import express, { Router, type IRouter } from "express";
import { sendFormNotification } from "../lib/notify";
import { logger } from "../lib/logger";

// Mounted BEFORE express.json() — Stripe signature verification requires the raw body.
const router: IRouter = Router();

router.post(
  "/webhooks/stripe",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const stripeKey = process.env.STRIPE_SECRET_KEY;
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

        logger.info(
          {
            sessionId: session.id,
            eventId: meta.eventId,
            ticketTypeId: meta.ticketTypeId,
            amountTotal: session.amount_total,
          },
          "Stripe webhook: checkout completed",
        );

        void sendFormNotification({
          subject: `🎟️ Ticket purchase completed${meta.eventTitle ? `: ${meta.eventTitle}` : ""}`,
          fields: {
            Buyer: meta.buyerName ?? "—",
            Email: session.customer_details?.email ?? session.customer_email ?? "—",
            Event: meta.eventTitle ?? meta.eventId ?? "—",
            "Ticket Type": meta.ticketName ?? meta.ticketTypeId ?? "—",
            Quantity: meta.quantity ?? "—",
            Total:
              session.amount_total != null
                ? `$${(session.amount_total / 100).toFixed(2)}`
                : "—",
            "Stripe Session": session.id,
          },
        });
      }

      res.status(200).json({ received: true });
    } catch (err) {
      logger.error({ err }, "Stripe webhook: signature verification failed");
      res.status(400).json({ error: "Webhook verification failed" });
    }
  },
);

export default router;
