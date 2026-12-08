import { sendWeeklyReport } from "./lib/weekly-report";

async function main() {
  const args = new Set(process.argv.slice(2));
  const isTest = args.has("--test");
  const recordRun = !isTest && !args.has("--no-record");

  const data = await sendWeeklyReport({ isTest, recordRun });
  console.log(
    JSON.stringify(
      {
        mode: isTest ? "test" : "original",
        reportDate: data.generatedAtDisplay,
        reportKey: data.reportDateKey,
        totalSettledCharges: data.totalSettledChargesCount,
        totalSettledNet: `$${(data.totalSettledNetCents / 100).toFixed(2)}`,
        totalTicketsSold: data.totalTicketsSold,
        totalTicketOrders: data.totalTicketOrders,
        totalTicketRevenue: `$${(data.totalTicketRevenueCents / 100).toFixed(2)}`,
        activeMonthlyPartners: data.activeMonthlyPartnersCount,
        monthlyRecurringRate: `$${(data.monthlyRecurringCents / 100).toFixed(2)}/mo`,
        recurringPaymentsCount: data.recurringPaymentsCount,
        recurringCollected: `$${(data.recurringCollectedCents / 100).toFixed(2)}`,
        oneTimeGiftsCount: data.oneTimeGifts.length,
        oneTimeGiftsTotal: `$${(data.oneTimeGiftsCents / 100).toFixed(2)}`,
        totalDonorRevenue: `$${(data.totalDonorRevenueCents / 100).toFixed(2)}`,
        uniqueDonors: data.uniqueDonorCount,
      },
      null,
      2,
    ),
  );
  process.exit(0);
}

main().catch((err) => {
  console.error("Failed to send weekly report:", err);
  process.exit(1);
});
