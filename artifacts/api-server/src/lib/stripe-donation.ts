import type Stripe from "stripe";
import { logger } from "./logger";

const MONTHLY_AMOUNT_CENTS = 800;
const PRODUCT_METADATA_KEY = "crumbBasketDonation";
const PRODUCT_METADATA_VALUE = "monthly-partner";

let cachedMonthlyPriceId: string | null = null;
let inFlight: Promise<string> | null = null;

/**
 * Returns the Stripe Price ID for the $8/month recurring partner donation.
 * Order of precedence:
 * 1. STRIPE_PRICE_ID env var (manual override)
 * 2. In-memory cache
 * 3. Existing Stripe product found via metadata (shared across dev/prod)
 * 4. Newly created product + recurring price
 */
export async function getMonthlyDonationPriceId(
  stripe: Stripe,
): Promise<string> {
  const override = process.env.STRIPE_PRICE_ID;
  if (override) return override;
  if (cachedMonthlyPriceId) return cachedMonthlyPriceId;
  if (inFlight) return inFlight;

  inFlight = resolveMonthlyPriceId(stripe).finally(() => {
    inFlight = null;
  });
  return inFlight;
}

async function resolveMonthlyPriceId(stripe: Stripe): Promise<string> {
  const existingProducts = await stripe.products.search({
    query: `metadata['${PRODUCT_METADATA_KEY}']:'${PRODUCT_METADATA_VALUE}' AND active:'true'`,
  });

  let product = existingProducts.data[0];
  if (product) {
    const prices = await stripe.prices.list({
      product: product.id,
      active: true,
      limit: 100,
    });
    const price = prices.data.find(
      (p) =>
        p.recurring?.interval === "month" &&
        p.unit_amount === MONTHLY_AMOUNT_CENTS &&
        p.currency === "usd",
    );
    if (price) {
      cachedMonthlyPriceId = price.id;
      return price.id;
    }
  }

  if (!product) {
    product = await stripe.products.create({
      name: "Crumb Basket Monthly Partner",
      description:
        "A recurring $8/month gift pooled with others to fund Gospel-centered ministry projects.",
      metadata: { [PRODUCT_METADATA_KEY]: PRODUCT_METADATA_VALUE },
    });
  }

  const price = await stripe.prices.create({
    product: product.id,
    unit_amount: MONTHLY_AMOUNT_CENTS,
    currency: "usd",
    recurring: { interval: "month" },
  });

  logger.info(
    { productId: product.id, priceId: price.id },
    "Stripe: created $8/month partner price",
  );

  cachedMonthlyPriceId = price.id;
  return price.id;
}
