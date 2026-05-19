import { db, eventsTable } from "@workspace/db";
import { sql } from "drizzle-orm";

const events = [
  {
    title: "Chad Jackson – Outdoor Worship Concert",
    slug: "chad-jackson-outdoor-worship-concert",
    description:
      "Join us for an outdoor worship concert with Chad Jackson at Cotton Square Park in Lufkin, TX. Doors open at 6:00 PM and the show begins at 7:00 PM. General Admission only — $15 per person.",
    location: "Lufkin, TX",
    venue: "Cotton Square Park",
    startsAt: new Date("2026-05-16T19:00:00-05:00"),
    endsAt: new Date("2026-05-16T21:00:00-05:00"),
    imageUrl: "",
    ticketUrl: null,
    artist: "Chad Jackson",
    category: "Worship Concert",
  },
  {
    title: "Jeff Allen: My First Final Farewell Tour",
    slug: "jeff-allen-my-first-final-farewell-tour",
    description:
      "Jeff Allen may (or may not) want to admit it, but he's getting old. At 69, Jeff is staring down his 70th year and decided it might be time to think about slowing down. The result? My First Final Farewell Tour. Yes — \"First\" and \"Final\" in the same sentence — because Jeff's not totally sure he's done. (After all, Cher had 20 farewell tours, and Elton John is still out there.)\n\nWhat he is sure of: he's bringing a mix of fan favorites and fresh new material to the stage. From the classic Happy Wife Happy Life routine you've been quoting for years, to fresh takes on marriage, family, and everyday life, Jeff is pulling it all together for a night that's hilarious, unforgettable, and uplifting.\n\nJeff Allen is one of America's most beloved comedians, with nearly 1 billion online views and a record-setting seven Dry Bar Comedy specials. He's been featured on America's Got Talent, The Today Show, Comedy Central, Showtime, and starred in the films Apostles of Comedy and My 7 Grandmas.\n\nVIP ($59.95) – Meet & Greet at 6:00 PM | General Admission ($39.95 or 4 for $150) – Doors at 6:45 PM | Show at 7:00 PM",
    location: "Lufkin, TX",
    venue: "Carpenter's Way Church",
    startsAt: new Date("2026-09-19T19:00:00-05:00"),
    endsAt: new Date("2026-09-19T21:30:00-05:00"),
    imageUrl: "",
    ticketUrl: null,
    artist: "Jeff Allen",
    category: "Comedy",
  },
  {
    title: "Steven McWhirter – Live in Concert",
    slug: "steven-mcwhirter-live-in-concert",
    description:
      "An evening with Christian recording artist and songwriter Steven McWhirter at the historic Pines Theater in Lufkin.\n\nVIP ($34.95) – Meet & Greet at 6:00 PM | General Admission ($24.95) – Doors at 6:30 PM | Show at 7:00 PM",
    location: "Lufkin, TX",
    venue: "Pines Theater",
    startsAt: new Date("2027-01-09T19:00:00-06:00"),
    endsAt: new Date("2027-01-09T21:00:00-06:00"),
    imageUrl: "",
    ticketUrl: null,
    artist: "Steven McWhirter",
    category: "Concert",
  },
  {
    title: "Victoria Jackson – Live at the Pines",
    slug: "victoria-jackson-live-at-the-pines",
    description:
      "Former Saturday Night Live star and Funny Girl Victoria Jackson comes to the Pines Theater in Lufkin for a one-of-a-kind evening of faith, laughter, and fun.\n\nVIP ($34.95) – Meet & Greet at 6:00 PM | General Admission ($24.95) – Doors at 6:30 PM | Show at 7:00 PM",
    location: "Lufkin, TX",
    venue: "Pines Theater",
    startsAt: new Date("2027-02-26T19:00:00-06:00"),
    endsAt: new Date("2027-02-26T21:00:00-06:00"),
    imageUrl: "",
    ticketUrl: null,
    artist: "Victoria Jackson",
    category: "Comedy",
  },
  {
    title: "Olivia Lane – Live in Concert",
    slug: "olivia-lane-live-in-concert",
    description:
      "Christian recording artist Olivia Lane brings her heartfelt music to the Pines Theater in Lufkin for an unforgettable evening of faith and song.\n\nVIP ($29.95) – Meet & Greet at 6:00 PM | General Admission ($20.00) – Doors at 6:30 PM | Show at 7:00 PM",
    location: "Lufkin, TX",
    venue: "Pines Theater",
    startsAt: new Date("2027-03-20T19:00:00-05:00"),
    endsAt: new Date("2027-03-20T21:00:00-05:00"),
    imageUrl: "",
    ticketUrl: null,
    artist: "Olivia Lane",
    category: "Concert",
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
