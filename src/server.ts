import { buildApp } from "./app.js";
import { loadConfig } from "./config/index.js";
import { createLogger } from "./logger.js";

const config = loadConfig();
const logger = createLogger(config);
const app = buildApp(config, logger);

try {
  await app.listen({
    host: config.server.host,
    port: config.server.port
  });
} catch (error) {
  logger.error({ error }, "Failed to start dexter-strava");
  process.exit(1);
}
