import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { eventsTable } from "./events";
import { ticketTypesTable } from "./ticketTypes";

export const ticketOrdersTable = pgTable("ticket_orders", {
  id: serial("id").primaryKey(),
  stripeSessionId: text("stripe_session_id").notNull().unique(),
  eventId: integer("event_id").references(() => eventsTable.id, {
    onDelete: "set null",
  }),
  ticketTypeId: integer("ticket_type_id").references(
    () => ticketTypesTable.id,
    { onDelete: "set null" },
  ),
  eventTitle: text("event_title"),
  ticketName: text("ticket_name"),
  buyerName: text("buyer_name"),
  buyerEmail: text("buyer_email"),
  quantity: integer("quantity"),
  amountTotalCents: integer("amount_total_cents"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type TicketOrder = typeof ticketOrdersTable.$inferSelect;
