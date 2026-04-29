import { Router, type IRouter } from "express";
import { db, contactMessagesTable } from "@workspace/db";
import { SubmitContactBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/contact", async (req, res) => {
  const parsed = SubmitContactBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message ?? "Invalid contact form",
    });
    return;
  }
  try {
    const [row] = await db
      .insert(contactMessagesTable)
      .values(parsed.data)
      .returning();
    if (!row) throw new Error("Insert returned no row");
    req.log.info({ contactId: row.id }, "Contact message saved");
    res.status(201).json({ id: row.id, success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to save contact message");
    res
      .status(500)
      .json({ error: "Failed to send message" });
  }
});

export default router;
