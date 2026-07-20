import { Router, type IRouter } from "express";
import { db, ticketOrdersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { timingSafeEqual } from "node:crypto";

// Admin-only export of ticket buyers, protected by the ADMIN_TOKEN secret.
// Not part of the public OpenAPI contract on purpose.
const router: IRouter = Router();

function isAuthorized(headerValue: unknown): boolean {
  const adminToken = process.env.ADMIN_TOKEN;
  if (!adminToken || typeof headerValue !== "string") return false;
  const expected = Buffer.from(adminToken);
  const provided = Buffer.from(headerValue);
  if (expected.length !== provided.length) return false;
  return timingSafeEqual(expected, provided);
}

function csvEscape(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

router.get("/events/:id/orders", async (req, res) => {
  if (!process.env.ADMIN_TOKEN) {
    res.status(503).json({
      error: "Admin export is not configured (ADMIN_TOKEN secret not set)",
    });
    return;
  }

  if (!isAuthorized(req.headers["x-admin-token"])) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const eventId = Number.parseInt(req.params.id ?? "", 10);
  if (Number.isNaN(eventId)) {
    res.status(400).json({ error: "Invalid event id" });
    return;
  }

  const orders = await db
    .select()
    .from(ticketOrdersTable)
    .where(eq(ticketOrdersTable.eventId, eventId))
    .orderBy(desc(ticketOrdersTable.createdAt));

  if (req.query.format === "csv") {
    const header =
      "buyer_name,buyer_email,event_title,ticket_name,quantity,amount_total,stripe_session_id,purchased_at";
    const rows = orders.map((o) =>
      [
        o.buyerName ?? "",
        o.buyerEmail ?? "",
        o.eventTitle ?? "",
        o.ticketName ?? "",
        o.quantity != null ? String(o.quantity) : "",
        o.amountTotalCents != null
          ? (o.amountTotalCents / 100).toFixed(2)
          : "",
        o.stripeSessionId,
        o.createdAt.toISOString(),
      ]
        .map(csvEscape)
        .join(","),
    );
    res
      .type("text/csv")
      .setHeader(
        "Content-Disposition",
        `attachment; filename="event-${eventId}-orders.csv"`,
      )
      .send([header, ...rows].join("\n"));
    return;
  }

  res.json({ orders });
});

export default router;
