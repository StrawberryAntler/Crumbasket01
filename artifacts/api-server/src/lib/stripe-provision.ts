import { db, eventsTable, ticketTypesTable } from "@workspace/db";
import { eq, isNull, and } from "drizzle-orm";
import { logger } from "./logger";
import { getMonthlyDonationPriceId } from "./stripe-donation";

/**
 * Auto-provisions Stripe Products + Prices for every ticket type that
 * doesn't yet have a stripe_price_id. Events with an external ticketUrl
 * (e.g. Jeff Allen via iTickets) are skipped.
 *
 * Idempotent: rows that already have a price ID are never touched, so
 * this is safe to run on every server startup. Adding a new event with
 * ticket tiers automatically gets Stripe prices on the next restart.
 */
export async function provisionStripePrices(): Promise<void> {
  const stripeKey = process.env.STRIPE_SECRET_KEY_CB ?? process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    logger.info(
      "Stripe provisioning: STRIPE_SECRET_KEY not set, skipping (ticket sales inactive)",
    );
    return;
  }

  try {
    const { default: Stripe } = await import("stripe");
    const stripe = new Stripe(stripeKey);

    // Log which Stripe account this key belongs to (diagnostics).
    try {
      const account = await stripe.accounts.retrieve(null);
      logger.info(
        {
          accountId: account.id,
          accountName:
            account.settings?.dashboard?.display_name ??
            account.business_profile?.name ??
            null,
          accountEmail: account.email ?? null,
        },
        "Stripe provisioning: connected account",
      );
    } catch {
      // non-fatal
    }

    // Ensure the $8/month partner donation price exists up front.
    await getMonthlyDonationPriceId(stripe);

    const rows = await db
      .select({
        ticketTypeId: ticketTypesTable.id,
        ticketName: ticketTypesTable.name,
        priceCents: ticketTypesTable.priceCents,
        description: ticketTypesTable.description,
        eventTitle: eventsTable.title,
        eventSlug: eventsTable.slug,
        ticketUrl: eventsTable.ticketUrl,
      })
      .from(ticketTypesTable)
      .innerJoin(eventsTable, eq(ticketTypesTable.eventId, eventsTable.id))
      .where(and(isNull(ticketTypesTable.stripePriceId), isNull(eventsTable.ticketUrl)));

    if (rows.length === 0) {
      logger.info("Stripe provisioning: all ticket types already provisioned");
      return;
    }

    for (const row of rows) {
      const productName = `${row.eventTitle} — ${row.ticketName}`;

      // Reuse an existing product if one was already created for this
      // event+tier (e.g. provisioned from another environment) so dev and
      // production share the same Stripe catalog.
      const existingProducts = await stripe.products.search({
        query: `metadata['eventSlug']:'${row.eventSlug.replace(/'/g, "\\'")}' AND metadata['ticketName']:'${row.ticketName.replace(/'/g, "\\'")}' AND active:'true'`,
      });

      let product = existingProducts.data[0];
      if (!product) {
        product = await stripe.products.create({
          name: productName,
          description: row.description ?? undefined,
          metadata: {
            eventSlug: row.eventSlug,
            ticketName: row.ticketName,
          },
        });
      }

      // Reuse an existing active price with the right amount, else create one.
      const existingPrices = await stripe.prices.list({
        product: product.id,
        active: true,
        limit: 100,
      });
      let price = existingPrices.data.find(
        (p) => p.unit_amount === row.priceCents && p.currency === "usd" && !p.recurring,
      );
      if (!price) {
        price = await stripe.prices.create({
          product: product.id,
          unit_amount: row.priceCents,
          currency: "usd",
        });
      }

      await db
        .update(ticketTypesTable)
        .set({ stripePriceId: price.id })
        .where(eq(ticketTypesTable.id, row.ticketTypeId));

      logger.info(
        { ticketTypeId: row.ticketTypeId, productId: product.id, priceId: price.id },
        `Stripe provisioning: created price for "${productName}"`,
      );
    }

    logger.info(
      { count: rows.length },
      "Stripe provisioning: completed successfully",
    );
  } catch (err) {
    logger.error({ err }, "Stripe provisioning: failed");
  }
}
