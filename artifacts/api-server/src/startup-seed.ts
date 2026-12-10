import { db, eventsTable, ticketTypesTable } from "@workspace/db";
import { eq, inArray } from "drizzle-orm";
import { logger } from "./lib/logger";
import { provisionStripePrices } from "./lib/stripe-provision";

const TICKET_URL_PATCHES: Record<string, string> = {
  "jeff-allen-my-first-final-farewell-tour":
    "https://www.itickets.com/events/486518",
};

const REAL_SLUGS = [
  "jeff-allen-my-first-final-farewell-tour",
  "band-reeves-live-in-concert",
  "victoria-jackson-live-at-the-pines",
  "olivia-lane-live-in-concert",
  "he-calls-me-daughter",
];

const EVENTS = [
  {
    title: "Chad Jackson – Outdoor Worship Concert",
    slug: "chad-jackson-outdoor-worship-concert",
    artist: "Chad Jackson",
    category: "Worship",
    venue: "Cotton Square Park",
    location: "Lufkin, TX",
    startsAt: new Date("2026-05-18T00:00:00Z"),
    endsAt: new Date("2026-05-18T02:30:00Z"),
    imageUrl: "/event-images/chad-jackson.png",
    ticketUrl: null,
    description:
      "An outdoor evening of worship with Chad Jackson at Cotton Square Park. Bring the family and enjoy a night of praise under the open sky.",
  },
  {
    title: "Jeff Allen: My First Final Farewell Tour",
    slug: "jeff-allen-my-first-final-farewell-tour",
    artist: "Jeff Allen",
    category: "Comedy",
    venue: "Carpenter's Way Church",
    location: "Lufkin, TX",
    startsAt: new Date("2026-09-20T00:00:00Z"),
    endsAt: new Date("2026-09-20T02:30:00Z"),
    imageUrl: "/event-images/jeff-allen.jpg",
    ticketUrl: "https://www.itickets.com/events/486518",
    description:
      "Jeff Allen may (or may not) want to admit it, but he's getting old. At 69, Jeff is staring down his 70th year and decided it might be time to think about slowing down. The result? My First Final Farewell Tour. Yes — \"First\" and \"Final\" in the same sentence — because Jeff's not totally sure he's done. (After all, Cher had 20 farewell tours, and Elton John is still out there.)\n\nWhat he is sure of: he's bringing a mix of fan favorites and fresh new material to the stage. From the classic Happy Wife Happy Life routine you've been quoting for years, to fresh takes on marriage, family, and everyday life, Jeff is pulling it all together for a night that's hilarious, unforgettable, and uplifting.\n\nJeff Allen is one of America's most beloved comedians, with nearly 1 billion online views and a record-setting seven Dry Bar Comedy specials. He's been featured on America's Got Talent, The Today Show, Comedy Central, Showtime, and starred in the films Apostles of Comedy and My 7 Grandmas.\n\nVIP ($59.95) – Meet & Greet at 6:00 PM | General Admission ($39.95 or 4 for $150) – Doors at 6:45 PM | Show at 7:00 PM\n\nVisit jeffallencomedy.com for more about Jeff.",
  },
  {
    title: "Band Reeves – Live in Concert",
    slug: "band-reeves-live-in-concert",
    artist: "Band Reeves",
    category: "Country",
    venue: "Pines Theater",
    location: "Lufkin, TX",
    startsAt: new Date("2027-01-10T01:00:00Z"),
    endsAt: new Date("2027-01-10T03:30:00Z"),
    imageUrl: "/event-images/band-reeves.jpg",
    ticketUrl: null,
    description:
      "An unforgettable evening of country music with Band Reeves, live at the historic Pines Theater in Lufkin, TX. Enjoy an intimate night of heartfelt storytelling and soulful sounds.\n\nOpening set by Chad Jackson: https://chadjacksonmusic.org\n\nDoors open at 6:30 PM. Show begins at 7:00 PM.\n\nVisit bandreeves.com for more about Band.",
  },
  {
    title: "Victoria Jackson – Live at the Pines",
    slug: "victoria-jackson-live-at-the-pines",
    artist: "Victoria Jackson",
    category: "Comedy",
    venue: "Pines Theater",
    location: "Lufkin, TX",
    startsAt: new Date("2027-02-27T01:00:00Z"),
    endsAt: new Date("2027-02-27T03:30:00Z"),
    imageUrl: "/event-images/victoria-jackson.jpg",
    ticketUrl: null,
    description:
      "Victoria Jackson — beloved comedian, actress, and author — brings her one-of-a-kind humor and faith-filled message to the Pines Theater stage.\n\nBest known for her years on Saturday Night Live, Victoria blends laugh-out-loud comedy with genuine heart. Don't miss this special evening!\n\nVIP Early Entry & Meet & Greet available. Visit victoriajackson.com for more.",
  },
  {
    title: "Olivia Lane – Live in Concert",
    slug: "olivia-lane-live-in-concert",
    artist: "Olivia Lane",
    category: "Country",
    venue: "Pines Theater",
    location: "Lufkin, TX",
    startsAt: new Date("2027-03-21T00:00:00Z"),
    endsAt: new Date("2027-03-21T02:30:00Z"),
    imageUrl: "/event-images/olivia-lane.jpg",
    ticketUrl: null,
    description:
      "Country recording artist Olivia Lane performs live at the Pines Theater in Lufkin, TX for an intimate evening of music and faith.\n\nDoors open at 6:30 PM. Show begins at 7:00 PM.\n\nVIP Early Entry & Meet & Greet available. Visit olivialane.com for more.",
  },
  {
    title: "He Calls Me Daughter",
    slug: "he-calls-me-daughter",
    artist: "",
    category: "Film",
    venue: "The Pines Theater",
    location: "Lufkin, TX",
    startsAt: new Date("2026-08-23T18:30:00Z"),
    endsAt: new Date("2026-08-23T23:00:00Z"),
    imageUrl: "/event-images/he-calls-me-daughter.webp",
    ticketUrl: "mailto:Info@crumbbasket.org",
    description:
      "CeCe Winans describes He Calls Me Daughter as a moving story of \"healing, hope, and restoration,\" emphasizing that finding Jesus allows people to truly experience a heavenly Father's love.\n\nChonda Pierce, who shares her own story in the film, says it simply: \"A heavenly Father changes everything.\" She notes that true identity is found when a woman realizes she is loved — and that God calls her His daughter.\n\nFaith-based reviewers note that while the movie is designed to heal women, Christian men are also using it as a wake-up call. Leaders are urging husbands and fathers to watch the film to understand the gravity of their role and to learn how to \"rise up and love as Jesus loves.\"\n\nThe Crumb Basket Foundation is making this opportunity available for our community. You don't want to miss it. Make reservations for yourself and a spouse or friend.\n\n\"I truly believe that the message in this film is going to change lives, deepen relationships, and bring light to places of darkness for the glory of The Father.\"\n— Kevin Hight, Founder and Executive Director, The Crumb Basket Foundation\n\nWhen: August 23rd @ 1:30 PM & 4:00 PM\nAdmission is FREE, but you must have a ticket or pre-register.\nHosted By The Crumb Basket Foundation\n\nTrailer: https://www.imdb.com/title/tt38162479/\nTickets: www.crumbbasket.org\nMore Info: Info@crumbbasket.org",
  },
];

const TICKET_TYPES: Record<
  string,
  { name: string; priceCents: number; description: string | null; maxQuantity: number | null; sortOrder: number }[]
> = {
  "jeff-allen-my-first-final-farewell-tour": [
    { name: "General Admission", priceCents: 3995, description: null, maxQuantity: null, sortOrder: 0 },
    { name: "VIP", priceCents: 5995, description: null, maxQuantity: null, sortOrder: 1 },
    { name: "4-Pack", priceCents: 15000, description: "Save with a group of 4 tickets", maxQuantity: 25, sortOrder: 2 },
  ],
  "band-reeves-live-in-concert": [
    { name: "General Admission", priceCents: 2500, description: null, maxQuantity: null, sortOrder: 0 },
    { name: "Early Entry", priceCents: 3500, description: "Early entry access before doors open", maxQuantity: null, sortOrder: 1 },
  ],
  "victoria-jackson-live-at-the-pines": [
    { name: "General Admission", priceCents: 2000, description: null, maxQuantity: null, sortOrder: 0 },
    { name: "VIP — Early Entry & Meet & Greet", priceCents: 3000, description: "Early entry plus a meet & greet with Victoria Jackson", maxQuantity: null, sortOrder: 1 },
  ],
  "olivia-lane-live-in-concert": [
    { name: "General Admission", priceCents: 2500, description: null, maxQuantity: null, sortOrder: 0 },
    { name: "VIP — Early Entry & Meet & Greet", priceCents: 3500, description: "Early entry plus a meet & greet with Olivia Lane", maxQuantity: null, sortOrder: 1 },
  ],
};

export async function runStartupSeed(): Promise<void> {
  try {
    // Always apply patches so production data stays current
    for (const [slug, ticketUrl] of Object.entries(TICKET_URL_PATCHES)) {
      await db
        .update(eventsTable)
        .set({ ticketUrl })
        .where(eq(eventsTable.slug, slug));
    }
    await db
      .update(eventsTable)
      .set({ imageUrl: "/event-images/jeff-allen.jpg" })
      .where(eq(eventsTable.slug, "jeff-allen-my-first-final-farewell-tour"));

    const bandReeves = EVENTS.find((e) => e.slug === "band-reeves-live-in-concert");
    if (bandReeves) {
      await db
        .update(eventsTable)
        .set({
          imageUrl: bandReeves.imageUrl,
          description: bandReeves.description,
        })
        .where(eq(eventsTable.slug, "band-reeves-live-in-concert"));
    }

    await db
      .update(eventsTable)
      .set({ imageUrl: "/event-images/victoria-jackson.jpg" })
      .where(eq(eventsTable.slug, "victoria-jackson-live-at-the-pines"));

    await db
      .update(eventsTable)
      .set({ imageUrl: "/event-images/olivia-lane.jpg" })
      .where(eq(eventsTable.slug, "olivia-lane-live-in-concert"));

    // Fix event times (all 7 PM Central, correct UTC)
    const timeFixes: { slug: string; startsAt: Date; endsAt: Date }[] = [
      { slug: "chad-jackson-outdoor-worship-concert",      startsAt: new Date("2026-05-18T00:00:00Z"), endsAt: new Date("2026-05-18T02:30:00Z") },
      { slug: "jeff-allen-my-first-final-farewell-tour",   startsAt: new Date("2026-09-20T00:00:00Z"), endsAt: new Date("2026-09-20T02:30:00Z") },
      { slug: "band-reeves-live-in-concert",               startsAt: new Date("2027-01-10T01:00:00Z"), endsAt: new Date("2027-01-10T03:30:00Z") },
      { slug: "victoria-jackson-live-at-the-pines",        startsAt: new Date("2027-02-27T01:00:00Z"), endsAt: new Date("2027-02-27T03:30:00Z") },
      { slug: "olivia-lane-live-in-concert",               startsAt: new Date("2027-03-21T00:00:00Z"), endsAt: new Date("2027-03-21T02:30:00Z") },
      { slug: "he-calls-me-daughter",                      startsAt: new Date("2026-08-23T18:30:00Z"), endsAt: new Date("2026-08-23T23:00:00Z") },
    ];
    for (const { slug, startsAt, endsAt } of timeFixes) {
      await db.update(eventsTable).set({ startsAt, endsAt }).where(eq(eventsTable.slug, slug));
    }

    // Check which real events already exist
    const existing = await db
      .select({ slug: eventsTable.slug })
      .from(eventsTable);
    const existingSlugs = new Set(existing.map((r) => r.slug));

    // If none of the real events exist yet (fresh/demo DB), clear old data first
    const hasAnyRealEvent = REAL_SLUGS.some((s) => existingSlugs.has(s));
    if (!hasAnyRealEvent && existing.length > 0) {
      logger.info("Startup seed: clearing placeholder data");
      await db.delete(ticketTypesTable);
      await db.delete(eventsTable);
      existingSlugs.clear();
    }

    // Reconcile: insert any events defined here that are missing from the DB.
    // Never deletes or overwrites existing rows, so adding a new event to
    // EVENTS (+ TICKET_TYPES) and restarting is all that's needed.
    for (const event of EVENTS) {
      if (existingSlugs.has(event.slug)) continue;
      const [row] = await db
        .insert(eventsTable)
        .values(event)
        .returning({ id: eventsTable.id, slug: eventsTable.slug });
      if (!row) continue;
      logger.info({ slug: row.slug }, "Startup seed: inserted missing event");

      const tickets = TICKET_TYPES[row.slug];
      if (tickets && tickets.length > 0) {
        await db
          .insert(ticketTypesTable)
          .values(tickets.map((t) => ({ ...t, eventId: row.id })));
      }
    }

    // Reconcile ticket types for existing events: insert any tier defined
    // here (by name) that the event doesn't have yet.
    const allEvents = await db
      .select({ id: eventsTable.id, slug: eventsTable.slug })
      .from(eventsTable);
    for (const ev of allEvents) {
      const tiers = TICKET_TYPES[ev.slug];
      if (!tiers || tiers.length === 0) continue;
      const existingTiers = await db
        .select({ name: ticketTypesTable.name })
        .from(ticketTypesTable)
        .where(eq(ticketTypesTable.eventId, ev.id));
      const existingNames = new Set(existingTiers.map((t) => t.name));
      const missing = tiers.filter((t) => !existingNames.has(t.name));
      if (missing.length > 0) {
        await db
          .insert(ticketTypesTable)
          .values(missing.map((t) => ({ ...t, eventId: ev.id })));
        logger.info(
          { slug: ev.slug, tiers: missing.map((t) => t.name) },
          "Startup seed: inserted missing ticket tiers",
        );
      }
    }

    logger.info("Startup seed: completed successfully");
    await provisionStripePrices();
  } catch (err) {
    logger.error({ err }, "Startup seed: failed");
  }
}
