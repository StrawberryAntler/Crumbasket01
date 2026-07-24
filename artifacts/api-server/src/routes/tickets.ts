import { Router, type IRouter } from "express";
import { db, eventsTable, ticketTypesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateTicketCheckoutBody } from "@workspace/api-zod";
import { sendFormNotification } from "../lib/notify";

const router: IRouter = Router();

router.post("/tickets/checkout", async (req, res) => {
  const parsed = CreateTicketCheckoutBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message ?? "Invalid request",
    });
    return;
  }

  const { ticketTypeId, quantity, email, name } = parsed.data;

  const [ticketType] = await db
    .select()
    .from(ticketTypesTable)
    .where(eq(ticketTypesTable.id, ticketTypeId))
    .limit(1);

  if (!ticketType) {
    res.status(404).json({ error: "Ticket type not found" });
    return;
  }

  const [event] = await db
    .select()
    .from(eventsTable)
    .where(eq(eventsTable.id, ticketType.eventId))
    .limit(1);

  if (!event) {
    res.status(404).json({ error: "Event not found" });
    return;
  }

  if (event.ticketUrl) {
    res.status(409).json({
      error: "Tickets for this event are sold through an external provider",
      ticketUrl: event.ticketUrl,
    });
    return;
  }

  void sendFormNotification({
    subject: `New ticket checkout attempt: ${event.title}`,
    fields: {
      Event: event.title,
      "Ticket Type": ticketType.name,
      Quantity: quantity,
      Name: name,
      Email: email,
      Total: `$${((ticketType.priceCents * quantity) / 100).toFixed(2)}`,
    },
  });

  const stripeKey = process.env.STRIPE_SECRET_KEY_CB ?? process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    res.status(503).json({
      error:
        "Ticket sales are not yet active — please check back soon or contact us directly.",
    });
    return;
  }

  try {
    const { default: Stripe } = await import("stripe");
    const stripe = new Stripe(stripeKey);

    const trustedDomain = process.env.REPLIT_DOMAINS?.split(",")[0]?.trim();
    const publicAppUrl =
      process.env.PUBLIC_APP_URL ??
      (trustedDomain ? `https://${trustedDomain}` : null);

    if (!publicAppUrl) {
      req.log.error("No trusted public URL configured for Stripe redirect");
      res.status(500).json({ error: "Checkout is not yet configured." });
      return;
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: email,
      line_items: [
        ticketType.stripePriceId
          ? { quantity, price: ticketType.stripePriceId }
          : {
              quantity,
              price_data: {
                currency: "usd",
                unit_amount: ticketType.priceCents,
                product_data: {
                  name: `${event.title} — ${ticketType.name}`,
                  description: ticketType.description ?? undefined,
                },
              },
            },
      ],
      success_url: `${publicAppUrl}/events/${event.id}?ticket=success`,
      cancel_url: `${publicAppUrl}/events/${event.id}?ticket=cancelled`,
      metadata: {
        eventId: String(event.id),
        ticketTypeId: String(ticketType.id),
        buyerName: name,
        eventTitle: event.title,
        ticketName: ticketType.name,
        quantity: String(quantity),
      },
    });

    req.log.info(
      { sessionId: session.id, eventId: event.id, ticketTypeId },
      "Ticket checkout session created",
    );

    res.json({
      checkoutUrl: session.url ?? null,
      sessionId: session.id,
      message: "Checkout session created",
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create ticket checkout session");
    res
      .status(500)
      .json({ error: "We couldn't start your checkout. Please try again." });
  }
});

export default router;
