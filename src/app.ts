import Fastify, { type FastifyBaseLogger } from "fastify";
import type { AppConfig } from "./config/schema.js";
import { registerHealthRoutes } from "./api/health.js";

export function buildApp(config: AppConfig, logger: FastifyBaseLogger) {
  const app = Fastify({
    loggerInstance: logger
  });

  app.decorate("config", config);
  void app.register(registerHealthRoutes);

  return app;
}
