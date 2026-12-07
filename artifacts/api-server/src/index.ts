import app from "./app";
import { logger } from "./lib/logger";
import { runStartupSeed } from "./startup-seed";
import { startWeeklyReportScheduler } from "./lib/weekly-report";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");

  // Seed real event data if production DB has placeholder events
  runStartupSeed().catch((e) =>
    logger.error({ err: e }, "Startup seed error"),
  );

  // Start automatic Monday weekly ticket & donor report check
  startWeeklyReportScheduler();
});
