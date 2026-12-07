import { pgTable, serial, text, timestamp, integer } from "drizzle-orm/pg-core";

export const weeklyReportRunsTable = pgTable("weekly_report_runs", {
  id: serial("id").primaryKey(),
  reportKey: text("report_key").notNull().unique(),
  recipient: text("recipient").notNull(),
  ticketCount: integer("ticket_count").notNull().default(0),
  ticketRevenueCents: integer("ticket_revenue_cents").notNull().default(0),
  donorCount: integer("donor_count").notNull().default(0),
  donorRevenueCents: integer("donor_revenue_cents").notNull().default(0),
  sentAt: timestamp("sent_at", { withTimezone: true }).defaultNow().notNull(),
});

export type WeeklyReportRun = typeof weeklyReportRunsTable.$inferSelect;
