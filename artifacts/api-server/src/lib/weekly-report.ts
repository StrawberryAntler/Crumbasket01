import Stripe from "stripe";
import { eq, sql } from "drizzle-orm";
import { db, weeklyReportRunsTable } from "@workspace/db";
import { sendHtmlEmail } from "./notify";
import { logger } from "./logger";

const REPORT_RECIPIENT = "kevin@crumbbasket.org";
const REPORT_TIMEZONE = "America/Chicago";

export interface TicketOrderRow {
  date: string;
  createdUnix: number;
  buyerName: string;
  buyerEmail: string;
  eventTitle: string;
  ticketName: string;
  quantity: number;
  amountCents: number;
  isLast7Days: boolean;
}

export interface EventTicketSummary {
  eventTitle: string;
  orderCount: number;
  ticketCount: number;
  revenueCents: number;
}

export interface MonthlyPartnerRow {
  name: string;
  email: string;
  monthlyCents: number;
  startedDate: string;
  createdUnix: number;
  status: string;
}

export interface OneTimeGiftRow {
  date: string;
  createdUnix: number;
  donorName: string;
  donorEmail: string;
  amountCents: number;
  isLast7Days: boolean;
}

export interface WeeklyReportData {
  generatedAtDisplay: string;
  reportDateKey: string;
  ticketOrders: TicketOrderRow[];
  ticketSummaryByEvent: EventTicketSummary[];
  totalTicketsSold: number;
  totalTicketOrders: number;
  totalTicketRevenueCents: number;
  last7DaysTickets: number;
  last7DaysTicketRevenueCents: number;
  activeMonthlyPartners: MonthlyPartnerRow[];
  monthlyRecurringCents: number;
  recurringPaymentsCount: number;
  recurringCollectedCents: number;
  last7DaysRecurringCents: number;
  oneTimeGifts: OneTimeGiftRow[];
  oneTimeGiftsCents: number;
  last7DaysOneTimeCents: number;
  totalDonorRevenueCents: number;
  last7DaysDonorRevenueCents: number;
  uniqueDonorCount: number;
}

function getChicagoDateParts(date = new Date()): {
  dateKey: string;
  weekday: string;
  hour: number;
  displayDate: string;
} {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: REPORT_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const year = get("year");
  const month = get("month");
  const day = get("day");
  const weekday = get("weekday");
  const rawHour = Number(get("hour"));
  const hour = rawHour === 24 ? 0 : rawHour;

  const displayDate = new Intl.DateTimeFormat("en-US", {
    timeZone: REPORT_TIMEZONE,
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);

  return {
    dateKey: `${year}-${month}-${day}`,
    weekday,
    hour,
    displayDate,
  };
}

function formatDateCT(unixSeconds: number): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: REPORT_TIMEZONE,
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(unixSeconds * 1000));
}

function formatMoney(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(cents / 100);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function ensureWeeklyReportTable(): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS weekly_report_runs (
      id SERIAL PRIMARY KEY,
      report_key TEXT NOT NULL UNIQUE,
      recipient TEXT NOT NULL,
      ticket_count INTEGER NOT NULL DEFAULT 0,
      ticket_revenue_cents INTEGER NOT NULL DEFAULT 0,
      donor_count INTEGER NOT NULL DEFAULT 0,
      donor_revenue_cents INTEGER NOT NULL DEFAULT 0,
      sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

export async function buildWeeklyReportData(now = new Date()): Promise<WeeklyReportData> {
  const stripeKey = process.env.STRIPE_SECRET_KEY_CB ?? process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    throw new Error("Stripe secret key is not configured");
  }

  const stripe = new Stripe(stripeKey);
  const { dateKey, displayDate } = getChicagoDateParts(now);
  const sevenDaysAgoUnix = Math.floor(now.getTime() / 1000) - 7 * 24 * 60 * 60;

  // Fetch Stripe products, charges, checkout sessions, subscriptions, and paid invoices
  const productMetaById = new Map<string, Stripe.Metadata>();
  for await (const product of stripe.products.list({ limit: 100 })) {
    productMetaById.set(product.id, product.metadata ?? {});
  }

  const refundedByPaymentIntent = new Map<string, number>();
  for await (const charge of stripe.charges.list({ limit: 100 })) {
    const pi =
      typeof charge.payment_intent === "string"
        ? charge.payment_intent
        : charge.payment_intent?.id;
    if (pi && charge.amount_refunded > 0) {
      refundedByPaymentIntent.set(
        pi,
        (refundedByPaymentIntent.get(pi) ?? 0) + charge.amount_refunded,
      );
    }
  }

  const ticketOrders: TicketOrderRow[] = [];
  const oneTimeGifts: OneTimeGiftRow[] = [];
  const donorEmails = new Set<string>();

  for await (const session of stripe.checkout.sessions.list({
    limit: 100,
    expand: ["data.line_items"],
  })) {
    if (session.status !== "complete" || session.payment_status !== "paid") {
      continue;
    }

    const piId =
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id;
    const refundedCents = piId ? (refundedByPaymentIntent.get(piId) ?? 0) : 0;
    const netAmountCents = Math.max(0, (session.amount_total ?? 0) - refundedCents);
    if (netAmountCents <= 0) {
      continue;
    }

    const lineItems = session.line_items?.data ?? [];
    const firstItem = lineItems[0];
    const firstProductId =
      typeof firstItem?.price?.product === "string"
        ? firstItem.price.product
        : firstItem?.price?.product?.id;
    const productMeta = firstProductId ? productMetaById.get(firstProductId) : undefined;

    const isTicket =
      Boolean(session.metadata?.ticketTypeId) || Boolean(productMeta?.eventSlug);

    const customerEmail =
      session.customer_details?.email ?? session.customer_email ?? "Unknown";
    const customerName =
      session.metadata?.buyerName ??
      session.metadata?.donorName ??
      session.customer_details?.name ??
      "Guest";
    const isLast7Days = session.created >= sevenDaysAgoUnix;

    if (isTicket) {
      const qtyFromMeta = Number(session.metadata?.quantity ?? 0);
      const qtyFromItems = lineItems.reduce((sum, li) => sum + (li.quantity ?? 0), 0);
      const quantity = qtyFromMeta > 0 ? qtyFromMeta : qtyFromItems || 1;
      const eventTitle =
        session.metadata?.eventTitle ??
        firstItem?.description?.split(" — ")[0] ??
        "Event Ticket";
      const ticketName =
        session.metadata?.ticketName ??
        productMeta?.ticketName ??
        firstItem?.description?.split(" — ")[1] ??
        "General Admission";

      ticketOrders.push({
        date: formatDateCT(session.created),
        createdUnix: session.created,
        buyerName: customerName,
        buyerEmail: customerEmail,
        eventTitle,
        ticketName,
        quantity,
        amountCents: netAmountCents,
        isLast7Days,
      });
    } else if (session.mode === "payment") {
      if (customerEmail && customerEmail !== "Unknown") {
        donorEmails.add(customerEmail.toLowerCase());
      }
      oneTimeGifts.push({
        date: formatDateCT(session.created),
        createdUnix: session.created,
        donorName: customerName,
        donorEmail: customerEmail,
        amountCents: netAmountCents,
        isLast7Days,
      });
    }
  }

  ticketOrders.sort((a, b) => b.createdUnix - a.createdUnix);
  oneTimeGifts.sort((a, b) => b.createdUnix - a.createdUnix);

  // Aggregate ticket summary by event
  const eventSummaryMap = new Map<string, EventTicketSummary>();
  for (const order of ticketOrders) {
    const existing = eventSummaryMap.get(order.eventTitle) ?? {
      eventTitle: order.eventTitle,
      orderCount: 0,
      ticketCount: 0,
      revenueCents: 0,
    };
    existing.orderCount += 1;
    existing.ticketCount += order.quantity;
    existing.revenueCents += order.amountCents;
    eventSummaryMap.set(order.eventTitle, existing);
  }
  const ticketSummaryByEvent = Array.from(eventSummaryMap.values()).sort(
    (a, b) => b.revenueCents - a.revenueCents,
  );

  // Active monthly partners
  const activeMonthlyPartners: MonthlyPartnerRow[] = [];
  for await (const sub of stripe.subscriptions.list({
    limit: 100,
    status: "all",
    expand: ["data.customer"],
  })) {
    const customer =
      typeof sub.customer === "object" && sub.customer && !sub.customer.deleted
        ? sub.customer
        : null;
    const email = customer?.email ?? "Unknown";
    const name = customer?.name ?? "Monthly Partner";
    if (email && email !== "Unknown") {
      donorEmails.add(email.toLowerCase());
    }
    if (sub.status === "active" || sub.status === "trialing") {
      const unitAmount = sub.items.data[0]?.price?.unit_amount ?? 800;
      const qty = sub.items.data[0]?.quantity ?? 1;
      activeMonthlyPartners.push({
        name,
        email,
        monthlyCents: unitAmount * qty,
        startedDate: formatDateCT(sub.created),
        createdUnix: sub.created,
        status: sub.status,
      });
    }
  }
  activeMonthlyPartners.sort((a, b) => b.createdUnix - a.createdUnix);

  // Recurring donations collected (paid Stripe invoices)
  let recurringPaymentsCount = 0;
  let recurringCollectedCents = 0;
  let last7DaysRecurringCents = 0;

  for await (const invoice of stripe.invoices.list({
    limit: 100,
    status: "paid",
  })) {
    const amountPaid = invoice.amount_paid ?? 0;
    if (amountPaid <= 0) continue;
    recurringPaymentsCount += 1;
    recurringCollectedCents += amountPaid;
    if (invoice.created >= sevenDaysAgoUnix) {
      last7DaysRecurringCents += amountPaid;
    }
    if (invoice.customer_email) {
      donorEmails.add(invoice.customer_email.toLowerCase());
    }
  }

  const totalTicketsSold = ticketOrders.reduce((s, o) => s + o.quantity, 0);
  const totalTicketRevenueCents = ticketOrders.reduce((s, o) => s + o.amountCents, 0);
  const last7DaysTickets = ticketOrders
    .filter((o) => o.isLast7Days)
    .reduce((s, o) => s + o.quantity, 0);
  const last7DaysTicketRevenueCents = ticketOrders
    .filter((o) => o.isLast7Days)
    .reduce((s, o) => s + o.amountCents, 0);

  const monthlyRecurringCents = activeMonthlyPartners.reduce(
    (s, p) => s + p.monthlyCents,
    0,
  );
  const oneTimeGiftsCents = oneTimeGifts.reduce((s, g) => s + g.amountCents, 0);
  const last7DaysOneTimeCents = oneTimeGifts
    .filter((g) => g.isLast7Days)
    .reduce((s, g) => s + g.amountCents, 0);

  const totalDonorRevenueCents = recurringCollectedCents + oneTimeGiftsCents;
  const last7DaysDonorRevenueCents = last7DaysRecurringCents + last7DaysOneTimeCents;

  return {
    generatedAtDisplay: displayDate,
    reportDateKey: dateKey,
    ticketOrders,
    ticketSummaryByEvent,
    totalTicketsSold,
    totalTicketOrders: ticketOrders.length,
    totalTicketRevenueCents,
    last7DaysTickets,
    last7DaysTicketRevenueCents,
    activeMonthlyPartners,
    monthlyRecurringCents,
    recurringPaymentsCount,
    recurringCollectedCents,
    last7DaysRecurringCents,
    oneTimeGifts,
    oneTimeGiftsCents,
    last7DaysOneTimeCents,
    totalDonorRevenueCents,
    last7DaysDonorRevenueCents,
    uniqueDonorCount: donorEmails.size,
  };
}

export function renderWeeklyReportHtml(
  data: WeeklyReportData,
  opts: { isTest?: boolean } = {},
): string {
  const testBanner = opts.isTest
    ? `<div style="background:#FEF3C7;border:1px solid #D8A24A;color:#78350F;padding:12px 16px;border-radius:8px;margin-bottom:20px;font-size:13px;">
        <strong>TEST REPORT:</strong> This is a test delivery of your automated Monday Ticket &amp; Donor Report using live Stripe data through ${escapeHtml(data.generatedAtDisplay)}.
      </div>`
    : "";

  const eventSummaryRows =
    data.ticketSummaryByEvent.length > 0
      ? data.ticketSummaryByEvent
          .map(
            (ev) => `<tr>
              <td style="padding:10px 12px;border-bottom:1px solid #E5E7EB;font-weight:600;color:#1F3A57;">${escapeHtml(ev.eventTitle)}</td>
              <td style="padding:10px 12px;border-bottom:1px solid #E5E7EB;text-align:right;">${ev.orderCount}</td>
              <td style="padding:10px 12px;border-bottom:1px solid #E5E7EB;text-align:right;">${ev.ticketCount}</td>
              <td style="padding:10px 12px;border-bottom:1px solid #E5E7EB;text-align:right;font-weight:600;">${formatMoney(ev.revenueCents)}</td>
            </tr>`,
          )
          .join("")
      : `<tr><td colspan="4" style="padding:14px 12px;color:#6B7280;text-align:center;">No ticket sales recorded in Stripe yet.</td></tr>`;

  const ticketOrderRows =
    data.ticketOrders.length > 0
      ? data.ticketOrders
          .map(
            (o) => `<tr>
              <td style="padding:8px 10px;border-bottom:1px solid #F3F4F6;white-space:nowrap;">${escapeHtml(o.date)}</td>
              <td style="padding:8px 10px;border-bottom:1px solid #F3F4F6;font-weight:500;">${escapeHtml(o.buyerName)}</td>
              <td style="padding:8px 10px;border-bottom:1px solid #F3F4F6;color:#4B5563;">${escapeHtml(o.buyerEmail)}</td>
              <td style="padding:8px 10px;border-bottom:1px solid #F3F4F6;">${escapeHtml(o.eventTitle)} (${escapeHtml(o.ticketName)})</td>
              <td style="padding:8px 10px;border-bottom:1px solid #F3F4F6;text-align:right;">${o.quantity}</td>
              <td style="padding:8px 10px;border-bottom:1px solid #F3F4F6;text-align:right;font-weight:600;">${formatMoney(o.amountCents)}</td>
            </tr>`,
          )
          .join("")
      : `<tr><td colspan="6" style="padding:14px 10px;color:#6B7280;text-align:center;">No ticket buyers yet.</td></tr>`;

  const monthlyPartnerRows =
    data.activeMonthlyPartners.length > 0
      ? data.activeMonthlyPartners
          .map(
            (p) => `<tr>
              <td style="padding:8px 10px;border-bottom:1px solid #F3F4F6;font-weight:500;">${escapeHtml(p.name)}</td>
              <td style="padding:8px 10px;border-bottom:1px solid #F3F4F6;color:#4B5563;">${escapeHtml(p.email)}</td>
              <td style="padding:8px 10px;border-bottom:1px solid #F3F4F6;white-space:nowrap;">${escapeHtml(p.startedDate)}</td>
              <td style="padding:8px 10px;border-bottom:1px solid #F3F4F6;text-align:right;font-weight:600;">${formatMoney(p.monthlyCents)}/mo</td>
            </tr>`,
          )
          .join("")
      : `<tr><td colspan="4" style="padding:14px 10px;color:#6B7280;text-align:center;">No active monthly partners yet.</td></tr>`;

  const oneTimeGiftRows =
    data.oneTimeGifts.length > 0
      ? data.oneTimeGifts
          .map(
            (g) => `<tr>
              <td style="padding:8px 10px;border-bottom:1px solid #F3F4F6;white-space:nowrap;">${escapeHtml(g.date)}</td>
              <td style="padding:8px 10px;border-bottom:1px solid #F3F4F6;font-weight:500;">${escapeHtml(g.donorName)}</td>
              <td style="padding:8px 10px;border-bottom:1px solid #F3F4F6;color:#4B5563;">${escapeHtml(g.donorEmail)}</td>
              <td style="padding:8px 10px;border-bottom:1px solid #F3F4F6;text-align:right;font-weight:600;">${formatMoney(g.amountCents)}</td>
            </tr>`,
          )
          .join("")
      : `<tr><td colspan="4" style="padding:14px 10px;color:#6B7280;text-align:center;">No one-time gifts recorded yet.</td></tr>`;

  return `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#FAF7F1;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1F3A57;">
  <div style="max-width:740px;margin:0 auto;padding:24px 16px;">
    <div style="background:#1F3A57;color:#FFFFFF;padding:24px 28px;border-radius:12px 12px 0 0;">
      <div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#D8A24A;font-weight:700;margin-bottom:6px;">
        The Crumb Basket Foundation
      </div>
      <h1 style="margin:0;font-size:22px;line-height:1.3;font-weight:700;">
        Weekly Ticket &amp; Donor Report
      </h1>
      <div style="margin-top:6px;font-size:13px;color:#C9D8E2;">
        Cumulative Stripe totals through ${escapeHtml(data.generatedAtDisplay)}
      </div>
    </div>

    <div style="background:#FFFFFF;padding:24px 28px;border-radius:0 0 12px 12px;border:1px solid #E5E7EB;border-top:none;">
      ${testBanner}

      <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;border-spacing:8px;margin:0 -8px 24px -8px;">
        <tr>
          <td width="50%" style="background:#FAF7F1;border:1px solid #E5E7EB;border-radius:10px;padding:14px 16px;vertical-align:top;">
            <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.05em;color:#6B7280;font-weight:600;">Ticket Sales to Date</div>
            <div style="font-size:24px;font-weight:700;color:#1F3A57;margin-top:4px;">${formatMoney(data.totalTicketRevenueCents)}</div>
            <div style="font-size:12px;color:#4B5563;margin-top:4px;">${data.totalTicketsSold} tickets across ${data.totalTicketOrders} orders (${data.last7DaysTickets} in last 7 days)</div>
          </td>
          <td width="50%" style="background:#FAF7F1;border:1px solid #E5E7EB;border-radius:10px;padding:14px 16px;vertical-align:top;">
            <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.05em;color:#6B7280;font-weight:600;">Total Donations to Date</div>
            <div style="font-size:24px;font-weight:700;color:#1F3A57;margin-top:4px;">${formatMoney(data.totalDonorRevenueCents)}</div>
            <div style="font-size:12px;color:#4B5563;margin-top:4px;">${data.activeMonthlyPartners.length} active monthly partners (${formatMoney(data.monthlyRecurringCents)}/mo) | ${formatMoney(data.last7DaysDonorRevenueCents)} in last 7 days</div>
          </td>
        </tr>
      </table>

      <h2 style="font-size:16px;margin:0 0 10px;padding-bottom:6px;border-bottom:2px solid #D8A24A;color:#1F3A57;">
        1. Ticket Report (All Sales to Date)
      </h2>

      <div style="font-size:13px;font-weight:600;color:#4B5563;margin:12px 0 6px;">Summary by Event</div>
      <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:13px;margin-bottom:18px;">
        <thead>
          <tr style="background:#F9FAFB;text-align:left;color:#6B7280;font-size:11px;text-transform:uppercase;letter-spacing:0.04em;">
            <th style="padding:8px 12px;border-bottom:1px solid #E5E7EB;">Event</th>
            <th style="padding:8px 12px;border-bottom:1px solid #E5E7EB;text-align:right;">Orders</th>
            <th style="padding:8px 12px;border-bottom:1px solid #E5E7EB;text-align:right;">Tickets</th>
            <th style="padding:8px 12px;border-bottom:1px solid #E5E7EB;text-align:right;">Revenue</th>
          </tr>
        </thead>
        <tbody>
          ${eventSummaryRows}
        </tbody>
      </table>

      <div style="font-size:13px;font-weight:600;color:#4B5563;margin:12px 0 6px;">All Ticket Orders</div>
      <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:12px;margin-bottom:28px;">
        <thead>
          <tr style="background:#F9FAFB;text-align:left;color:#6B7280;font-size:11px;text-transform:uppercase;letter-spacing:0.04em;">
            <th style="padding:8px 10px;border-bottom:1px solid #E5E7EB;">Date</th>
            <th style="padding:8px 10px;border-bottom:1px solid #E5E7EB;">Buyer</th>
            <th style="padding:8px 10px;border-bottom:1px solid #E5E7EB;">Email</th>
            <th style="padding:8px 10px;border-bottom:1px solid #E5E7EB;">Event &amp; Tier</th>
            <th style="padding:8px 10px;border-bottom:1px solid #E5E7EB;text-align:right;">Qty</th>
            <th style="padding:8px 10px;border-bottom:1px solid #E5E7EB;text-align:right;">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${ticketOrderRows}
        </tbody>
      </table>

      <h2 style="font-size:16px;margin:0 0 10px;padding-bottom:6px;border-bottom:2px solid #D8A24A;color:#1F3A57;">
        2. Donor Report (All Giving to Date)
      </h2>

      <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:13px;margin:12px 0 18px;background:#FAF7F1;border-radius:8px;">
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid #E5E7EB;">Active Monthly Partners</td>
          <td style="padding:10px 14px;border-bottom:1px solid #E5E7EB;text-align:right;font-weight:600;">${data.activeMonthlyPartners.length} (${formatMoney(data.monthlyRecurringCents)}/month)</td>
        </tr>
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid #E5E7EB;">Recurring Payments Collected (${data.recurringPaymentsCount} payments)</td>
          <td style="padding:10px 14px;border-bottom:1px solid #E5E7EB;text-align:right;font-weight:600;">${formatMoney(data.recurringCollectedCents)}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid #E5E7EB;">One-Time Gifts (${data.oneTimeGifts.length} gifts)</td>
          <td style="padding:10px 14px;border-bottom:1px solid #E5E7EB;text-align:right;font-weight:600;">${formatMoney(data.oneTimeGiftsCents)}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px;font-weight:700;color:#1F3A57;">Total Donations Collected (${data.uniqueDonorCount} unique donors)</td>
          <td style="padding:10px 14px;text-align:right;font-weight:700;color:#1F3A57;">${formatMoney(data.totalDonorRevenueCents)}</td>
        </tr>
      </table>

      <div style="font-size:13px;font-weight:600;color:#4B5563;margin:12px 0 6px;">Active Monthly Partners</div>
      <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:12px;margin-bottom:20px;">
        <thead>
          <tr style="background:#F9FAFB;text-align:left;color:#6B7280;font-size:11px;text-transform:uppercase;letter-spacing:0.04em;">
            <th style="padding:8px 10px;border-bottom:1px solid #E5E7EB;">Partner</th>
            <th style="padding:8px 10px;border-bottom:1px solid #E5E7EB;">Email</th>
            <th style="padding:8px 10px;border-bottom:1px solid #E5E7EB;">Started</th>
            <th style="padding:8px 10px;border-bottom:1px solid #E5E7EB;text-align:right;">Monthly Gift</th>
          </tr>
        </thead>
        <tbody>
          ${monthlyPartnerRows}
        </tbody>
      </table>

      <div style="font-size:13px;font-weight:600;color:#4B5563;margin:12px 0 6px;">One-Time Gifts</div>
      <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:12px;margin-bottom:20px;">
        <thead>
          <tr style="background:#F9FAFB;text-align:left;color:#6B7280;font-size:11px;text-transform:uppercase;letter-spacing:0.04em;">
            <th style="padding:8px 10px;border-bottom:1px solid #E5E7EB;">Date</th>
            <th style="padding:8px 10px;border-bottom:1px solid #E5E7EB;">Donor</th>
            <th style="padding:8px 10px;border-bottom:1px solid #E5E7EB;">Email</th>
            <th style="padding:8px 10px;border-bottom:1px solid #E5E7EB;text-align:right;">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${oneTimeGiftRows}
        </tbody>
      </table>

      <div style="margin-top:24px;padding-top:14px;border-top:1px solid #E5E7EB;font-size:11px;color:#6B7280;text-align:center;">
        Automated weekly report for The Crumb Basket Foundation sent every Monday to ${REPORT_RECIPIENT} from live Stripe data.
      </div>
    </div>
  </div>
</body>
</html>`;
}

export async function sendWeeklyReport(opts: {
  isTest?: boolean;
  recordRun?: boolean;
  recipient?: string;
} = {}): Promise<WeeklyReportData> {
  const isTest = opts.isTest ?? false;
  const recordRun = opts.recordRun ?? !isTest;
  const recipient = opts.recipient ?? REPORT_RECIPIENT;

  const data = await buildWeeklyReportData();
  const subjectPrefix = isTest ? "[TEST] " : "";
  const subject = `${subjectPrefix}Crumb Basket Weekly Ticket & Donor Report - ${data.generatedAtDisplay}`;
  const html = renderWeeklyReportHtml(data, { isTest });

  await sendHtmlEmail({ to: recipient, subject, html });

  if (recordRun) {
    await ensureWeeklyReportTable();
    await db
      .insert(weeklyReportRunsTable)
      .values({
        reportKey: data.reportDateKey,
        recipient,
        ticketCount: data.totalTicketsSold,
        ticketRevenueCents: data.totalTicketRevenueCents,
        donorCount: data.uniqueDonorCount,
        donorRevenueCents: data.totalDonorRevenueCents,
      })
      .onConflictDoNothing({ target: weeklyReportRunsTable.reportKey });
  }

  logger.info(
    {
      isTest,
      recipient,
      reportKey: data.reportDateKey,
      tickets: data.totalTicketsSold,
      ticketRevenueCents: data.totalTicketRevenueCents,
      donorRevenueCents: data.totalDonorRevenueCents,
    },
    "Weekly ticket and donor report sent",
  );

  return data;
}

let inFlightCheck: Promise<void> | null = null;
let lastCheckedAt = 0;

/**
 * Checks if it is Monday at or after 8:00 AM Central Time and sends this week's
 * report if it has not already been sent. Uses a DB unique constraint on the
 * Monday date key so concurrent instances or repeated checks never send twice.
 */
export async function maybeSendScheduledMondayReport(): Promise<boolean> {
  const now = new Date();
  const { dateKey, weekday, hour } = getChicagoDateParts(now);

  // Only trigger on Mondays at or after 8:00 AM America/Chicago
  if (weekday !== "Mon" || hour < 8) {
    return false;
  }

  await ensureWeeklyReportTable();

  // Atomically claim this Monday's report slot before sending
  const claimed = await db
    .insert(weeklyReportRunsTable)
    .values({
      reportKey: dateKey,
      recipient: REPORT_RECIPIENT,
    })
    .onConflictDoNothing({ target: weeklyReportRunsTable.reportKey })
    .returning({ id: weeklyReportRunsTable.id });

  if (claimed.length === 0) {
    return false;
  }

  try {
    const data = await sendWeeklyReport({ isTest: false, recordRun: false });
    await db
      .update(weeklyReportRunsTable)
      .set({
        ticketCount: data.totalTicketsSold,
        ticketRevenueCents: data.totalTicketRevenueCents,
        donorCount: data.uniqueDonorCount,
        donorRevenueCents: data.totalDonorRevenueCents,
      })
      .where(eq(weeklyReportRunsTable.reportKey, dateKey));
    return true;
  } catch (err) {
    // Release the claim so a subsequent check can retry
    await db
      .delete(weeklyReportRunsTable)
      .where(eq(weeklyReportRunsTable.reportKey, dateKey))
      .catch(() => {});
    logger.error({ err, reportKey: dateKey }, "Scheduled Monday report failed");
    return false;
  }
}

export function triggerMondayReportCheckNonBlocking(): void {
  const nowMs = Date.now();
  // Throttle checks to at most once every 15 minutes per process
  if (inFlightCheck || nowMs - lastCheckedAt < 15 * 60 * 1000) {
    return;
  }
  lastCheckedAt = nowMs;
  inFlightCheck = maybeSendScheduledMondayReport()
    .then(() => {})
    .catch((err) => logger.error({ err }, "Monday report check error"))
    .finally(() => {
      inFlightCheck = null;
    });
}

export function startWeeklyReportScheduler(): void {
  // Check once shortly after server startup
  setTimeout(() => {
    triggerMondayReportCheckNonBlocking();
  }, 5000).unref();

  // Check every hour while the server is running
  setInterval(() => {
    triggerMondayReportCheckNonBlocking();
  }, 60 * 60 * 1000).unref();
}
