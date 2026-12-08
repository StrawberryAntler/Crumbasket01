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

export interface EventTierSummary {
  eventTitle: string;
  ticketName: string;
  orderCount: number;
  ticketCount: number;
  revenueCents: number;
}

export interface MonthlyPartnerRow {
  name: string;
  email: string;
  monthlyCents: number;
  paymentsCount: number;
  totalGivenCents: number;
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
  sourceLabel: string;
  isLast7Days: boolean;
}

export interface WeeklyReportData {
  generatedAtDisplay: string;
  reportDateKey: string;
  totalSettledChargesCount: number;
  totalSettledNetCents: number;
  ticketOrders: TicketOrderRow[];
  ticketSummaryByTier: EventTierSummary[];
  totalTicketsSold: number;
  totalTicketOrders: number;
  totalTicketRevenueCents: number;
  last7DaysTickets: number;
  last7DaysTicketRevenueCents: number;
  monthlyPartners: MonthlyPartnerRow[];
  activeMonthlyPartnersCount: number;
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

function cleanText(value: string | null | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : fallback;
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

/**
 * Reconciles directly against EVERY settled Stripe charge so no ticket sale
 * or donation (checkout session, subscription renewal, payment link, or direct
 * charge) can ever be missed.
 */
export async function buildWeeklyReportData(now = new Date()): Promise<WeeklyReportData> {
  const stripeKey = process.env.STRIPE_SECRET_KEY_CB ?? process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    throw new Error("Stripe secret key is not configured");
  }

  const stripe = new Stripe(stripeKey);
  const { dateKey, displayDate } = getChicagoDateParts(now);
  const sevenDaysAgoUnix = Math.floor(now.getTime() / 1000) - 7 * 24 * 60 * 60;

  // 1. Products (for event metadata classification)
  const productMetaById = new Map<string, Stripe.Metadata>();
  for await (const product of stripe.products.list({ limit: 100 })) {
    productMetaById.set(product.id, product.metadata ?? {});
  }

  // 2. Completed/paid checkout sessions keyed by PaymentIntent ID
  const sessionByPi = new Map<string, Stripe.Checkout.Session>();
  for await (const session of stripe.checkout.sessions.list({
    limit: 100,
    expand: ["data.line_items"],
  })) {
    if (session.status !== "complete" && session.payment_status !== "paid") {
      continue;
    }
    const piId =
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id;
    if (piId) {
      sessionByPi.set(piId, session);
    }
  }

  // 3. Subscriptions (active and historical) with customer details
  const partnerByEmail = new Map<string, MonthlyPartnerRow>();
  const partnerByCustomerId = new Map<string, MonthlyPartnerRow>();

  for await (const sub of stripe.subscriptions.list({
    limit: 100,
    status: "all",
    expand: ["data.customer"],
  })) {
    const customer =
      typeof sub.customer === "object" && sub.customer && !sub.customer.deleted
        ? sub.customer
        : null;
    const customerId = customer?.id ?? (typeof sub.customer === "string" ? sub.customer : "");
    const email = cleanText(customer?.email, "Unknown");
    const name = cleanText(customer?.name, "Monthly Partner");
    const unitAmount = sub.items.data[0]?.price?.unit_amount ?? 800;
    const qty = sub.items.data[0]?.quantity ?? 1;

    const row: MonthlyPartnerRow = {
      name,
      email,
      monthlyCents: unitAmount * qty,
      paymentsCount: 0,
      totalGivenCents: 0,
      startedDate: formatDateCT(sub.created),
      createdUnix: sub.created,
      status: sub.status,
    };

    if (email !== "Unknown") {
      partnerByEmail.set(email.toLowerCase(), row);
    }
    if (customerId) {
      partnerByCustomerId.set(customerId, row);
    }
  }

  // 4. Ground truth: every paid, succeeded Stripe charge (net of refunds)
  const ticketOrders: TicketOrderRow[] = [];
  const oneTimeGifts: OneTimeGiftRow[] = [];
  const donorEmails = new Set<string>();

  let totalSettledChargesCount = 0;
  let totalSettledNetCents = 0;
  let recurringPaymentsCount = 0;
  let recurringCollectedCents = 0;
  let last7DaysRecurringCents = 0;

  for await (const charge of stripe.charges.list({ limit: 100 })) {
    if (!charge.paid || charge.status !== "succeeded") continue;

    const netCents = Math.max(0, charge.amount - (charge.amount_refunded ?? 0));
    if (netCents <= 0) continue;

    totalSettledChargesCount += 1;
    totalSettledNetCents += netCents;

    const piId =
      typeof charge.payment_intent === "string"
        ? charge.payment_intent
        : charge.payment_intent?.id;
    const customerId =
      typeof charge.customer === "string"
        ? charge.customer
        : charge.customer?.id ?? "";

    const session = piId ? sessionByPi.get(piId) : undefined;
    const lineItems = session?.line_items?.data ?? [];
    const firstItem = lineItems[0];
    const firstProductId =
      typeof firstItem?.price?.product === "string"
        ? firstItem.price.product
        : firstItem?.price?.product?.id;
    const productMeta = firstProductId ? productMetaById.get(firstProductId) : undefined;

    const descLower = (charge.description ?? "").toLowerCase();
    const isLast7Days = charge.created >= sevenDaysAgoUnix;

    const isTicket =
      Boolean(session?.metadata?.ticketTypeId) ||
      Boolean(productMeta?.eventSlug) ||
      Boolean(charge.metadata?.ticketTypeId);

    const isRecurringSubscription =
      !isTicket &&
      (descLower.startsWith("subscription") ||
        Boolean(customerId && partnerByCustomerId.has(customerId) && !session));

    const email = cleanText(
      session?.customer_details?.email ??
        session?.customer_email ??
        charge.billing_details?.email ??
        charge.receipt_email,
      "Unknown",
    );
    const name = cleanText(
      session?.metadata?.buyerName ??
        session?.metadata?.donorName ??
        session?.customer_details?.name ??
        charge.billing_details?.name,
      "Guest",
    );

    if (isTicket) {
      const qtyFromMeta = Number(session?.metadata?.quantity ?? 0);
      const qtyFromItems = lineItems.reduce((sum, li) => sum + (li.quantity ?? 0), 0);
      const quantity = qtyFromMeta > 0 ? qtyFromMeta : qtyFromItems || 1;
      const eventTitle = cleanText(
        session?.metadata?.eventTitle ??
          firstItem?.description?.split(" — ")[0],
        "Event Ticket",
      );
      const ticketName = cleanText(
        session?.metadata?.ticketName ??
          productMeta?.ticketName ??
          firstItem?.description?.split(" — ")[1],
        "General Admission",
      );

      ticketOrders.push({
        date: formatDateCT(charge.created),
        createdUnix: charge.created,
        buyerName: name,
        buyerEmail: email,
        eventTitle,
        ticketName,
        quantity,
        amountCents: netCents,
        isLast7Days,
      });
    } else if (isRecurringSubscription) {
      recurringPaymentsCount += 1;
      recurringCollectedCents += netCents;
      if (isLast7Days) {
        last7DaysRecurringCents += netCents;
      }
      if (email !== "Unknown") {
        donorEmails.add(email.toLowerCase());
      }

      const partner =
        (customerId ? partnerByCustomerId.get(customerId) : undefined) ??
        (email !== "Unknown" ? partnerByEmail.get(email.toLowerCase()) : undefined);

      if (partner) {
        partner.paymentsCount += 1;
        partner.totalGivenCents += netCents;
      } else {
        // Historical subscription whose subscription object wasn't matched
        const fallbackPartner: MonthlyPartnerRow = {
          name,
          email,
          monthlyCents: netCents,
          paymentsCount: 1,
          totalGivenCents: netCents,
          startedDate: formatDateCT(charge.created),
          createdUnix: charge.created,
          status: "past",
        };
        if (email !== "Unknown") {
          partnerByEmail.set(email.toLowerCase(), fallbackPartner);
        }
      }
    } else {
      if (email !== "Unknown") {
        donorEmails.add(email.toLowerCase());
      }
      const sourceLabel = cleanText(
        firstItem?.description ?? charge.description,
        "One-Time Gift",
      );
      oneTimeGifts.push({
        date: formatDateCT(charge.created),
        createdUnix: charge.created,
        donorName: name,
        donorEmail: email,
        amountCents: netCents,
        sourceLabel,
        isLast7Days,
      });
    }
  }

  ticketOrders.sort((a, b) => b.createdUnix - a.createdUnix);
  oneTimeGifts.sort((a, b) => b.createdUnix - a.createdUnix);

  // Aggregate tickets by Event + Tier
  const tierMap = new Map<string, EventTierSummary>();
  for (const order of ticketOrders) {
    const key = `${order.eventTitle}::${order.ticketName}`;
    const existing = tierMap.get(key) ?? {
      eventTitle: order.eventTitle,
      ticketName: order.ticketName,
      orderCount: 0,
      ticketCount: 0,
      revenueCents: 0,
    };
    existing.orderCount += 1;
    existing.ticketCount += order.quantity;
    existing.revenueCents += order.amountCents;
    tierMap.set(key, existing);
  }
  const ticketSummaryByTier = Array.from(tierMap.values()).sort(
    (a, b) => b.revenueCents - a.revenueCents,
  );

  // Deduplicate monthly partners and sort active first, then by total given
  const monthlyPartners = Array.from(
    new Set([...partnerByCustomerId.values(), ...partnerByEmail.values()]),
  ).sort((a, b) => {
    const aActive = a.status === "active" || a.status === "trialing" ? 1 : 0;
    const bActive = b.status === "active" || b.status === "trialing" ? 1 : 0;
    if (aActive !== bActive) return bActive - aActive;
    if (b.totalGivenCents !== a.totalGivenCents) return b.totalGivenCents - a.totalGivenCents;
    return b.createdUnix - a.createdUnix;
  });

  for (const p of monthlyPartners) {
    if (p.email !== "Unknown") {
      donorEmails.add(p.email.toLowerCase());
    }
  }

  const activePartners = monthlyPartners.filter(
    (p) => p.status === "active" || p.status === "trialing",
  );

  const totalTicketsSold = ticketOrders.reduce((s, o) => s + o.quantity, 0);
  const totalTicketRevenueCents = ticketOrders.reduce((s, o) => s + o.amountCents, 0);
  const last7DaysTickets = ticketOrders
    .filter((o) => o.isLast7Days)
    .reduce((s, o) => s + o.quantity, 0);
  const last7DaysTicketRevenueCents = ticketOrders
    .filter((o) => o.isLast7Days)
    .reduce((s, o) => s + o.amountCents, 0);

  const monthlyRecurringCents = activePartners.reduce((s, p) => s + p.monthlyCents, 0);
  const oneTimeGiftsCents = oneTimeGifts.reduce((s, g) => s + g.amountCents, 0);
  const last7DaysOneTimeCents = oneTimeGifts
    .filter((g) => g.isLast7Days)
    .reduce((s, g) => s + g.amountCents, 0);

  const totalDonorRevenueCents = recurringCollectedCents + oneTimeGiftsCents;
  const last7DaysDonorRevenueCents = last7DaysRecurringCents + last7DaysOneTimeCents;

  return {
    generatedAtDisplay: displayDate,
    reportDateKey: dateKey,
    totalSettledChargesCount,
    totalSettledNetCents,
    ticketOrders,
    ticketSummaryByTier,
    totalTicketsSold,
    totalTicketOrders: ticketOrders.length,
    totalTicketRevenueCents,
    last7DaysTickets,
    last7DaysTicketRevenueCents,
    monthlyPartners,
    activeMonthlyPartnersCount: activePartners.length,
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
  const testNotice = opts.isTest
    ? `<div style="background:#FFFBEB;border-left:3px solid #D8A24A;color:#78350F;padding:10px 14px;margin:0 0 24px 0;font-size:13px;line-height:1.5;">
        <strong>Test Delivery:</strong> Live Stripe data through ${escapeHtml(data.generatedAtDisplay)}.
      </div>`
    : "";

  const tierRows =
    data.ticketSummaryByTier.length > 0
      ? data.ticketSummaryByTier
          .map(
            (t) => `<tr>
              <td style="padding:10px 0;border-bottom:1px solid #F1F5F9;">
                <div style="font-weight:600;color:#1F3A57;">${escapeHtml(t.eventTitle)}</div>
                <div style="font-size:12px;color:#64748B;">${escapeHtml(t.ticketName)}</div>
              </td>
              <td style="padding:10px 8px;border-bottom:1px solid #F1F5F9;text-align:right;color:#475569;">${t.ticketCount}</td>
              <td style="padding:10px 0;border-bottom:1px solid #F1F5F9;text-align:right;font-weight:600;color:#1F3A57;">${formatMoney(t.revenueCents)}</td>
            </tr>`,
          )
          .join("") +
        `<tr>
          <td style="padding:10px 0;font-weight:700;color:#1F3A57;">Total Tickets</td>
          <td style="padding:10px 8px;text-align:right;font-weight:700;color:#1F3A57;">${data.totalTicketsSold}</td>
          <td style="padding:10px 0;text-align:right;font-weight:700;color:#1F3A57;">${formatMoney(data.totalTicketRevenueCents)}</td>
        </tr>`
      : `<tr><td colspan="3" style="padding:16px 0;color:#64748B;font-size:13px;">No ticket sales recorded in Stripe yet.</td></tr>`;

  const ticketBuyerRows =
    data.ticketOrders.length > 0
      ? data.ticketOrders
          .map(
            (o) => `<tr>
              <td style="padding:10px 8px 10px 0;border-bottom:1px solid #F1F5F9;white-space:nowrap;color:#64748B;font-size:12px;vertical-align:top;">${escapeHtml(o.date)}</td>
              <td style="padding:10px 8px;border-bottom:1px solid #F1F5F9;vertical-align:top;">
                <div style="font-weight:600;color:#1F3A57;">${escapeHtml(o.buyerName)}</div>
                <div style="font-size:12px;color:#64748B;">${escapeHtml(o.buyerEmail)}</div>
              </td>
              <td style="padding:10px 8px;border-bottom:1px solid #F1F5F9;vertical-align:top;">
                <div style="color:#1F3A57;">${escapeHtml(o.eventTitle)}</div>
                <div style="font-size:12px;color:#64748B;">${escapeHtml(o.ticketName)}</div>
              </td>
              <td style="padding:10px 8px;border-bottom:1px solid #F1F5F9;text-align:right;color:#475569;vertical-align:top;">${o.quantity}</td>
              <td style="padding:10px 0;border-bottom:1px solid #F1F5F9;text-align:right;font-weight:600;color:#1F3A57;vertical-align:top;">${formatMoney(o.amountCents)}</td>
            </tr>`,
          )
          .join("")
      : `<tr><td colspan="5" style="padding:16px 0;color:#64748B;font-size:13px;">No ticket buyers yet.</td></tr>`;

  const monthlyPartnerRows =
    data.monthlyPartners.length > 0
      ? data.monthlyPartners
          .map((p) => {
            const isActive = p.status === "active" || p.status === "trialing";
            const statusSuffix = isActive ? "" : ` (${p.status})`;
            return `<tr>
              <td style="padding:10px 8px 10px 0;border-bottom:1px solid #F1F5F9;vertical-align:top;">
                <div style="font-weight:600;color:#1F3A57;">${escapeHtml(p.name)}${escapeHtml(statusSuffix)}</div>
                <div style="font-size:12px;color:#64748B;">${escapeHtml(p.email)}</div>
              </td>
              <td style="padding:10px 8px;border-bottom:1px solid #F1F5F9;white-space:nowrap;color:#64748B;font-size:12px;vertical-align:top;">${escapeHtml(p.startedDate)}</td>
              <td style="padding:10px 8px;border-bottom:1px solid #F1F5F9;text-align:right;color:#475569;vertical-align:top;">${p.paymentsCount}</td>
              <td style="padding:10px 8px;border-bottom:1px solid #F1F5F9;text-align:right;color:#64748B;font-size:12px;vertical-align:top;">${formatMoney(p.monthlyCents)}/mo</td>
              <td style="padding:10px 0;border-bottom:1px solid #F1F5F9;text-align:right;font-weight:600;color:#1F3A57;vertical-align:top;">${formatMoney(p.totalGivenCents)}</td>
            </tr>`;
          })
          .join("") +
        `<tr>
          <td colspan="2" style="padding:10px 0;font-weight:700;color:#1F3A57;">Total Recurring (${data.activeMonthlyPartnersCount} active)</td>
          <td style="padding:10px 8px;text-align:right;font-weight:700;color:#1F3A57;">${data.recurringPaymentsCount}</td>
          <td style="padding:10px 8px;text-align:right;font-weight:600;color:#64748B;font-size:12px;">${formatMoney(data.monthlyRecurringCents)}/mo</td>
          <td style="padding:10px 0;text-align:right;font-weight:700;color:#1F3A57;">${formatMoney(data.recurringCollectedCents)}</td>
        </tr>`
      : `<tr><td colspan="5" style="padding:16px 0;color:#64748B;font-size:13px;">No monthly partners yet.</td></tr>`;

  const oneTimeGiftRows =
    data.oneTimeGifts.length > 0
      ? data.oneTimeGifts
          .map(
            (g) => `<tr>
              <td style="padding:10px 8px 10px 0;border-bottom:1px solid #F1F5F9;white-space:nowrap;color:#64748B;font-size:12px;vertical-align:top;">${escapeHtml(g.date)}</td>
              <td style="padding:10px 8px;border-bottom:1px solid #F1F5F9;vertical-align:top;">
                <div style="font-weight:600;color:#1F3A57;">${escapeHtml(g.donorName)}</div>
                <div style="font-size:12px;color:#64748B;">${escapeHtml(g.donorEmail)}</div>
              </td>
              <td style="padding:10px 0;border-bottom:1px solid #F1F5F9;text-align:right;font-weight:600;color:#1F3A57;vertical-align:top;">${formatMoney(g.amountCents)}</td>
            </tr>`,
          )
          .join("") +
        `<tr>
          <td colspan="2" style="padding:10px 0;font-weight:700;color:#1F3A57;">Total One-Time Gifts (${data.oneTimeGifts.length})</td>
          <td style="padding:10px 0;text-align:right;font-weight:700;color:#1F3A57;">${formatMoney(data.oneTimeGiftsCents)}</td>
        </tr>`
      : `<tr><td colspan="3" style="padding:16px 0;color:#64748B;font-size:13px;">No one-time gifts recorded yet.</td></tr>`;

  return `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#FAF7F1;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1F3A57;-webkit-font-smoothing:antialiased;">
  <div style="max-width:680px;margin:0 auto;padding:32px 16px;">
    <div style="background:#FFFFFF;border:1px solid #E5E7EB;border-radius:12px;padding:32px;">

      <div style="border-bottom:1px solid #E5E7EB;padding-bottom:20px;margin-bottom:24px;">
        <div style="font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#B8862E;margin-bottom:6px;">
          The Crumb Basket Foundation
        </div>
        <h1 style="margin:0;font-size:24px;line-height:1.25;font-weight:700;color:#1F3A57;">
          Weekly Ticket &amp; Donor Report
        </h1>
        <div style="margin-top:6px;font-size:13px;color:#64748B;">
          All Stripe activity through ${escapeHtml(data.generatedAtDisplay)}
        </div>
      </div>

      ${testNotice}

      <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;border-spacing:8px;margin:0 -8px 28px -8px;">
        <tr>
          <td width="33.3%" style="background:#FAF7F1;border-radius:8px;padding:16px;vertical-align:top;">
            <div style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;color:#64748B;">Total Collected</div>
            <div style="font-size:22px;font-weight:700;color:#1F3A57;margin-top:6px;">${formatMoney(data.totalSettledNetCents)}</div>
            <div style="font-size:12px;color:#64748B;margin-top:4px;">${data.totalSettledChargesCount} payments</div>
          </td>
          <td width="33.3%" style="background:#FAF7F1;border-radius:8px;padding:16px;vertical-align:top;">
            <div style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;color:#64748B;">Ticket Sales</div>
            <div style="font-size:22px;font-weight:700;color:#1F3A57;margin-top:6px;">${formatMoney(data.totalTicketRevenueCents)}</div>
            <div style="font-size:12px;color:#64748B;margin-top:4px;">${data.totalTicketsSold} tickets (${data.last7DaysTickets} last 7d)</div>
          </td>
          <td width="33.3%" style="background:#FAF7F1;border-radius:8px;padding:16px;vertical-align:top;">
            <div style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;color:#64748B;">Donations</div>
            <div style="font-size:22px;font-weight:700;color:#1F3A57;margin-top:6px;">${formatMoney(data.totalDonorRevenueCents)}</div>
            <div style="font-size:12px;color:#64748B;margin-top:4px;">${data.activeMonthlyPartnersCount} monthly (${formatMoney(data.monthlyRecurringCents)}/mo)</div>
          </td>
        </tr>
      </table>

      <div style="margin-bottom:32px;">
        <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#1F3A57;border-bottom:2px solid #1F3A57;padding-bottom:6px;margin-bottom:16px;">
          Tickets
        </div>

        <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:13px;margin-bottom:24px;">
          <thead>
            <tr style="text-align:left;color:#94A3B8;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;">
              <th style="padding:0 0 8px 0;border-bottom:1px solid #E5E7EB;font-weight:600;">Event &amp; Tier</th>
              <th style="padding:0 8px 8px 8px;border-bottom:1px solid #E5E7EB;text-align:right;font-weight:600;">Qty</th>
              <th style="padding:0 0 8px 0;border-bottom:1px solid #E5E7EB;text-align:right;font-weight:600;">Revenue</th>
            </tr>
          </thead>
          <tbody>
            ${tierRows}
          </tbody>
        </table>

        <div style="font-size:12px;font-weight:600;color:#64748B;margin:0 0 8px 0;">Buyers</div>
        <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:13px;">
          <thead>
            <tr style="text-align:left;color:#94A3B8;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;">
              <th style="padding:0 8px 8px 0;border-bottom:1px solid #E5E7EB;font-weight:600;">Date</th>
              <th style="padding:0 8px 8px 8px;border-bottom:1px solid #E5E7EB;font-weight:600;">Buyer</th>
              <th style="padding:0 8px 8px 8px;border-bottom:1px solid #E5E7EB;font-weight:600;">Event</th>
              <th style="padding:0 8px 8px 8px;border-bottom:1px solid #E5E7EB;text-align:right;font-weight:600;">Qty</th>
              <th style="padding:0 0 8px 0;border-bottom:1px solid #E5E7EB;text-align:right;font-weight:600;">Paid</th>
            </tr>
          </thead>
          <tbody>
            ${ticketBuyerRows}
          </tbody>
        </table>
      </div>

      <div style="margin-bottom:24px;">
        <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#1F3A57;border-bottom:2px solid #1F3A57;padding-bottom:6px;margin-bottom:16px;">
          Donors
        </div>

        <div style="font-size:12px;font-weight:600;color:#64748B;margin:0 0 8px 0;">Monthly Partners</div>
        <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:13px;margin-bottom:24px;">
          <thead>
            <tr style="text-align:left;color:#94A3B8;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;">
              <th style="padding:0 8px 8px 0;border-bottom:1px solid #E5E7EB;font-weight:600;">Partner</th>
              <th style="padding:0 8px 8px 8px;border-bottom:1px solid #E5E7EB;font-weight:600;">Started</th>
              <th style="padding:0 8px 8px 8px;border-bottom:1px solid #E5E7EB;text-align:right;font-weight:600;">Pmts</th>
              <th style="padding:0 8px 8px 8px;border-bottom:1px solid #E5E7EB;text-align:right;font-weight:600;">Rate</th>
              <th style="padding:0 0 8px 0;border-bottom:1px solid #E5E7EB;text-align:right;font-weight:600;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${monthlyPartnerRows}
          </tbody>
        </table>

        <div style="font-size:12px;font-weight:600;color:#64748B;margin:0 0 8px 0;">One-Time Gifts</div>
        <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:13px;">
          <thead>
            <tr style="text-align:left;color:#94A3B8;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;">
              <th style="padding:0 8px 8px 0;border-bottom:1px solid #E5E7EB;font-weight:600;">Date</th>
              <th style="padding:0 8px 8px 8px;border-bottom:1px solid #E5E7EB;font-weight:600;">Donor</th>
              <th style="padding:0 0 8px 0;border-bottom:1px solid #E5E7EB;text-align:right;font-weight:600;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${oneTimeGiftRows}
          </tbody>
        </table>
      </div>

      <div style="border-top:1px solid #E5E7EB;padding-top:16px;font-size:11px;color:#94A3B8;line-height:1.5;">
        Reconciled against all ${data.totalSettledChargesCount} settled Stripe payments (${formatMoney(data.totalSettledNetCents)} net) through ${escapeHtml(data.generatedAtDisplay)}. Sent automatically every Monday to ${REPORT_RECIPIENT}.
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
      charges: data.totalSettledChargesCount,
      netCents: data.totalSettledNetCents,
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

  if (weekday !== "Mon" || hour < 8) {
    return false;
  }

  await ensureWeeklyReportTable();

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
  setTimeout(() => {
    triggerMondayReportCheckNonBlocking();
  }, 5000).unref();

  setInterval(() => {
    triggerMondayReportCheckNonBlocking();
  }, 60 * 60 * 1000).unref();
}
