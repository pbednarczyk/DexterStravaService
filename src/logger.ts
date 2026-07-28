import pino from "pino";
import type { AppConfig } from "./config/schema.js";

export function createLogger(config: AppConfig) {
  return pino({
    name: "dexter-strava",
    level: config.logging.level
  });
}
