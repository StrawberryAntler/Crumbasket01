import { Router, type IRouter } from "express";
import { CreateDonationBody } from "@workspace/api-zod";
import { sendFormNotification } from "../lib/notify";

const router: IRouter = Router();

router.post("/donate", async (req, res) => {
  const parsed = CreateDonationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message ?? "Invalid donation",
    });
    return;
  }

  const { name, email, amountCents } = parsed.data;

  const stripeKey = process.env.STRIPE_SECRET_KEY_CB ?? process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    res.status(503).json({
      error:
        "Our giving page isn't quite ready yet — please contact us directly and we'll help you give.",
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
      res.status(500).json({ error: "Donations are not yet configured." });
      return;
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: amountCents,
            product_data: {
              name: "One-Time Gift — The Crumb Basket Foundation",
              description:
                "A one-time gift pooled with others to fund Gospel-centered ministry projects.",
            },
          },
        },
      ],
      success_url: `${publicAppUrl}/partner?status=success`,
      cancel_url: `${publicAppUrl}/partner?status=cancelled`,
      metadata: {
        donorName: name,
        donationType: "one-time",
        amountCents: String(amountCents),
      },
    });

    req.log.info(
      { sessionId: session.id, amountCents },
      "One-time donation checkout session created",
    );

    void sendFormNotification({
      subject: `New one-time donation started: ${name}`,
      fields: {
        Name: name,
        Email: email,
        Amount: `$${(amountCents / 100).toFixed(2)}`,
      },
    });

    res.json({
      checkoutUrl: session.url ?? null,
      sessionId: session.id,
      message: "Checkout session created",
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create donation checkout session");
    res.status(500).json({
      error: "We couldn't start your donation. Please try again.",
    });
  }
});

export default router;
