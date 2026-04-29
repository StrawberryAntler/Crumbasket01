import { db, eventsTable } from "@workspace/db";
import { sql } from "drizzle-orm";

const events = [
  {
    title: "Worship Night: Gather the Crumbs",
    slug: "worship-night-gather-the-crumbs",
    description:
      "An evening of worship and intercession dedicated to the foundation's mission. Local musicians lead in song, with testimonies from the ministries our partners support. Doors open thirty minutes before the service. Free admission with a freewill offering.",
    location: "Nashville, TN",
    venue: "Cornerstone Chapel",
    startsAt: new Date("2026-06-12T19:00:00-05:00"),
    endsAt: new Date("2026-06-12T21:30:00-05:00"),
    imageUrl:
      "https://images.unsplash.com/photo-1519834022362-8b7b1b1cdf25?auto=format&fit=crop&w=1600&q=80",
    ticketUrl: null,
    artist: "Cornerstone Worship Collective",
    category: "Worship Night",
  },
  {
    title: "Partner Breakfast: Pooling the Loaves",
    slug: "partner-breakfast-pooling-the-loaves",
    description:
      "A morning of fellowship for our monthly partners. Hear quarterly updates from the foundation, meet ministry leaders we've supported, and share a meal. Hosted by The Crumb Basket Foundation. Childcare provided.",
    location: "Franklin, TN",
    venue: "The Harvest Table",
    startsAt: new Date("2026-07-19T08:30:00-05:00"),
    endsAt: new Date("2026-07-19T10:30:00-05:00"),
    imageUrl:
      "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1600&q=80",
    ticketUrl: null,
    artist: "Foundation Team",
    category: "Fellowship",
  },
  {
    title: "Acoustic Benefit: Songs for the Mission Field",
    slug: "acoustic-benefit-songs-for-the-mission-field",
    description:
      "Singer-songwriter Anna Reilly leads an intimate acoustic evening to benefit the foundation's overseas Gospel work. All proceeds gathered are pooled and given to a translation ministry serving unreached language groups in West Africa.",
    location: "Asheville, NC",
    venue: "The Hearthside Listening Room",
    startsAt: new Date("2026-09-05T19:30:00-04:00"),
    endsAt: new Date("2026-09-05T21:30:00-04:00"),
    imageUrl:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1600&q=80",
    ticketUrl: "https://example.com/tickets/acoustic-benefit",
    artist: "Anna Reilly",
    category: "Benefit Concert",
  },
  {
    title: "Service Day: Hands That Gather",
    slug: "service-day-hands-that-gather",
    description:
      "A morning of practical service in partnership with a local food rescue ministry. Volunteers will gather, sort, and deliver food that would otherwise be lost. A reflection on John 6:12 closes the morning. Lunch provided.",
    location: "Knoxville, TN",
    venue: "Second Harvest Warehouse",
    startsAt: new Date("2026-04-18T09:00:00-04:00"),
    endsAt: new Date("2026-04-18T13:00:00-04:00"),
    imageUrl:
      "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1600&q=80",
    ticketUrl: null,
    artist: "Foundation Volunteers",
    category: "Service Day",
  },
];

async function main() {
  console.log("Clearing existing events...");
  await db.execute(sql`TRUNCATE TABLE events RESTART IDENTITY CASCADE`);
  console.log("Inserting seed events...");
  await db.insert(eventsTable).values(events);
  console.log(`Seeded ${events.length} events.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
