import { Router, type IRouter } from "express";
import { db, eventsTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import { GetEventParams } from "@workspace/api-zod";

const router: IRouter = Router();

function serializeEvent(row: typeof eventsTable.$inferSelect) {
  const now = new Date();
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    location: row.location,
    venue: row.venue,
    startsAt: row.startsAt.toISOString(),
    endsAt: row.endsAt.toISOString(),
    imageUrl: row.imageUrl,
    ticketUrl: row.ticketUrl,
    artist: row.artist,
    category: row.category,
    status: row.endsAt < now ? "past" : "upcoming",
  };
}

router.get("/events", async (req, res) => {
  try {
    const rows = await db
      .select()
      .from(eventsTable)
      .orderBy(asc(eventsTable.startsAt));
    res.json(rows.map(serializeEvent));
  } catch (err) {
    req.log.error({ err }, "Failed to list events");
    res
      .status(500)
      .json({ error: "Failed to load events" });
  }
});

router.get("/events/:id", async (req, res) => {
  const parsed = GetEventParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res
      .status(400)
      .json({ error: "Invalid event id" });
    return;
  }
  try {
    const [row] = await db
      .select()
      .from(eventsTable)
      .where(eq(eventsTable.id, parsed.data.id))
      .limit(1);
    if (!row) {
      res
        .status(404)
        .json({ error: "Event not found" });
      return;
    }
    res.json(serializeEvent(row));
  } catch (err) {
    req.log.error({ err }, "Failed to get event");
    res
      .status(500)
      .json({ error: "Failed to load event" });
  }
});

export default router;
