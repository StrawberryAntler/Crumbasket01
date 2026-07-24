import { Router, type IRouter } from "express";
import { db, subscribersTable } from "@workspace/db";
import { CreateSubscriptionBody } from "@workspace/api-zod";
import { sendFormNotification } from "../lib/notify";
import { getMonthlyDonationPriceId } from "../lib/stripe-donation";

const router: IRouter = Router();

router.post("/subscribe", async (req, res) => {
  const parsed = CreateSubscriptionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message ?? "Invalid subscription",
    });
    return;
  }

  try {
    const [row] = await db
      .insert(subscribersTable)
      .values({
        name: parsed.data.name,
        email: parsed.data.email,
        status: "pending",
      })
      .returning();
    if (!row) throw new Error("Insert returned no row");
    req.log.info({ subscriberId: row.id }, "Subscriber recorded");

    void sendFormNotification({
      subject: `New $8/month partner signup: ${parsed.data.name}`,
      fields: {
        Name: parsed.data.name,
        Email: parsed.data.email,
      },
    });
  } catch (err) {
    req.log.error({ err }, "Failed to record subscriber");
  }

  const stripeKey = process.env.STRIPE_SECRET_KEY_CB ?? process.env.STRIPE_SECRET_KEY;

  if (!stripeKey) {
    res.status(503).json({
      error:
        "Our giving page isn't quite ready yet — we've saved your interest and will reach out soon. In the meantime, please contact us directly.",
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
      res.status(500).json({
        error: "Subscription setup is not yet configured.",
      });
      return;
    }
    const stripePriceId = await getMonthlyDonationPriceId(stripe);
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      customer_email: parsed.data.email,
      line_items: [{ price: stripePriceId, quantity: 1 }],
      success_url: `${publicAppUrl}/partner?status=success`,
      cancel_url: `${publicAppUrl}/partner?status=cancelled`,
    });
    res.json({
      checkoutUrl: session.url ?? null,
      sessionId: session.id,
      message: "Checkout session created",
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create Stripe checkout session");
    res.status(500).json({
      error: "We couldn't start your subscription. Please try again.",
    });
  }
});

export default router;
