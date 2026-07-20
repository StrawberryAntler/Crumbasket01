import { db, eventsTable, ticketTypesTable } from "@workspace/db";
import { eq, isNull, and } from "drizzle-orm";
import { logger } from "./logger";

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
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    logger.info(
      "Stripe provisioning: STRIPE_SECRET_KEY not set, skipping (ticket sales inactive)",
    );
    return;
  }

  try {
    const { default: Stripe } = await import("stripe");
    const stripe = new Stripe(stripeKey);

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
      const product = await stripe.products.create({
        name: productName,
        description: row.description ?? undefined,
        metadata: {
          eventSlug: row.eventSlug,
          ticketTypeId: String(row.ticketTypeId),
        },
      });

      const price = await stripe.prices.create({
        product: product.id,
        unit_amount: row.priceCents,
        currency: "usd",
      });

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
