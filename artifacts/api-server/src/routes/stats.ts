import { Router, type IRouter } from "express";
import { db, eventsTable, subscribersTable } from "@workspace/db";
import { sql, eq } from "drizzle-orm";
import { GetImpactStatsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/stats", async (req, res) => {
  try {
    const [partnersRow] = await db
      .select({ count: sql<number>`cast(count(*) as int)` })
      .from(subscribersTable)
      .where(eq(subscribersTable.status, "active"));
    const [eventsRow] = await db
      .select({ count: sql<number>`cast(count(*) as int)` })
      .from(eventsTable);

    const partners = partnersRow?.count ?? 0;
    const eventsHosted = eventsRow?.count ?? 0;

    const data = GetImpactStatsResponse.parse({
      partners,
      crumbsGathered: partners * 8 * 12,
      ministriesSupported: 4,
      eventsHosted,
    });
    res.json(data);
  } catch (err) {
    req.log.error({ err }, "Failed to load stats");
    res
      .status(500)
      .json({ error: "Failed to load stats" });
  }
});

export default router;
