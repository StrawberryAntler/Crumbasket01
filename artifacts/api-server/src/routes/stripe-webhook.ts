import express, { Router, type IRouter } from "express";
import { db, ticketOrdersTable } from "@workspace/db";
import { sendFormNotification } from "../lib/notify";
import { logger } from "../lib/logger";

// Mounted BEFORE express.json() — Stripe signature verification requires the raw body.
const router: IRouter = Router();

router.post(
  "/webhooks/stripe",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const stripeKey = process.env.STRIPE_SECRET_KEY_CB ?? process.env.STRIPE_SECRET_KEY;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!stripeKey || !webhookSecret) {
      res.status(503).json({ error: "Stripe webhooks not configured" });
      return;
    }

    const signature = req.headers["stripe-signature"];
    if (!signature || Array.isArray(signature)) {
      res.status(400).json({ error: "Missing signature" });
      return;
    }

    try {
      const { default: Stripe } = await import("stripe");
      const stripe = new Stripe(stripeKey);

      const event = stripe.webhooks.constructEvent(
        req.body as Buffer,
        signature,
        webhookSecret,
      );

      if (event.type === "checkout.session.completed") {
        const session = event.data.object;
        const meta = session.metadata ?? {};
        const isTicket = Boolean(meta.ticketTypeId);
        const buyerEmail =
          session.customer_details?.email ?? session.customer_email ?? "—";
        const total =
          session.amount_total != null
            ? `$${(session.amount_total / 100).toFixed(2)}`
            : "—";

        logger.info(
          {
            sessionId: session.id,
            eventId: meta.eventId,
            ticketTypeId: meta.ticketTypeId,
            amountTotal: session.amount_total,
          },
          "Stripe webhook: checkout completed",
        );

        if (isTicket) {
          const parsedQuantity = Number.parseInt(meta.quantity ?? "", 10);
          const parsedEventId = Number.parseInt(meta.eventId ?? "", 10);
          const parsedTicketTypeId = Number.parseInt(
            meta.ticketTypeId ?? "",
            10,
          );

          try {
            const inserted = await db
              .insert(ticketOrdersTable)
              .values({
                stripeSessionId: session.id,
                eventId: Number.isNaN(parsedEventId) ? null : parsedEventId,
                ticketTypeId: Number.isNaN(parsedTicketTypeId)
                  ? null
                  : parsedTicketTypeId,
                eventTitle: meta.eventTitle ?? null,
                ticketName: meta.ticketName ?? null,
                buyerName: meta.buyerName ?? null,
                buyerEmail:
                  session.customer_details?.email ??
                  session.customer_email ??
                  null,
                quantity: Number.isNaN(parsedQuantity) ? null : parsedQuantity,
                amountTotalCents: session.amount_total,
              })
              .onConflictDoNothing({
                target: ticketOrdersTable.stripeSessionId,
              })
              .returning({ id: ticketOrdersTable.id });

            if (inserted.length === 0) {
              logger.info(
                { sessionId: session.id },
                "Stripe webhook: ticket order already recorded, skipping",
              );
              res.status(200).json({ received: true });
              return;
            }

            logger.info(
              { sessionId: session.id, orderId: inserted[0]?.id },
              "Stripe webhook: ticket order recorded",
            );
          } catch (dbErr) {
            logger.error(
              { err: dbErr, sessionId: session.id },
              "Stripe webhook: failed to record ticket order",
            );
            res.status(500).json({ error: "Failed to record ticket order" });
            return;
          }

          void sendFormNotification({
            subject: `🎟️ Ticket purchase completed${meta.eventTitle ? `: ${meta.eventTitle}` : ""}`,
            fields: {
              Buyer: meta.buyerName ?? "—",
              Email: buyerEmail,
              Event: meta.eventTitle ?? meta.eventId ?? "—",
              "Ticket Type": meta.ticketName ?? meta.ticketTypeId ?? "—",
              Quantity: meta.quantity ?? "—",
              Total: total,
              "Stripe Session": session.id,
            },
          });
        } else {
          const isRecurring = session.mode === "subscription";
          void sendFormNotification({
            subject: isRecurring
              ? "💛 New $8/month partner completed checkout"
              : "💛 One-time donation completed",
            fields: {
              Donor: meta.donorName ?? meta.buyerName ?? "—",
              Email: buyerEmail,
              Type: isRecurring ? "Monthly $8 partnership" : "One-time gift",
              Total: total,
              "Stripe Session": session.id,
            },
          });
        }
      }

      res.status(200).json({ received: true });
    } catch (err) {
      logger.error({ err }, "Stripe webhook: signature verification failed");
      res.status(400).json({ error: "Webhook verification failed" });
    }
  },
);

export default router;
