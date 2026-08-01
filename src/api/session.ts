import type { FastifyBaseLogger, FastifyInstance } from "fastify";
import { BrowserEngine } from "../browser/browser-engine.js";
import type { AppState } from "../app-state.js";
import type { AppConfig } from "../config/schema.js";
import { SessionCheckTechnicalError } from "../session/session-errors.js";
import { SessionManager } from "../session/session-manager.js";

export function registerSessionRoutes(
  app: FastifyInstance,
  config: AppConfig,
  logger: FastifyBaseLogger,
  state: AppState
) {
  app.post("/api/v1/session/check", async (_request, reply) => {
    const browserEngine = new BrowserEngine(config, logger);
    const sessionManager = new SessionManager(browserEngine, logger);

    try {
      const result = await sessionManager.checkSession();
      state.lastSessionCheck = result;
      return result;
    } catch (error) {
      if (error instanceof SessionCheckTechnicalError) {
        state.lastSessionCheck = error.result;
        return reply.code(500).send(error.result);
      }

      throw error;
    }
  });
}
