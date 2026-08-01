import Fastify, { type FastifyBaseLogger } from "fastify";
import type { AppConfig } from "./config/schema.js";
import { registerHealthRoutes } from "./api/health.js";
import { registerSessionRoutes } from "./api/session.js";
import { createAppState } from "./app-state.js";

export function buildApp(config: AppConfig, logger: FastifyBaseLogger) {
  const app = Fastify({
    loggerInstance: logger
  });

  app.decorate("config", config);
  const state = createAppState();
  void app.register(registerHealthRoutes);
  void registerSessionRoutes(app, config, logger, state);

  return app;
}
