import type { FastifyBaseLogger } from "fastify";
import type { Page } from "playwright";
import type { BrowserEngine } from "../browser/browser-engine.js";
import { classifySessionPage, STRAVA_DASHBOARD_URL } from "./session-classifier.js";
import { SessionCheckTechnicalError } from "./session-errors.js";
import type { SessionCheckResult } from "./session-result.js";

export class SessionManager {
  constructor(
    private readonly browserEngine: BrowserEngine,
    private readonly logger: FastifyBaseLogger,
    private readonly dashboardUrl = STRAVA_DASHBOARD_URL
  ) {}

  async checkSession(): Promise<SessionCheckResult> {
    const startedAt = Date.now();
    let page: Page | undefined;

    this.logger.info(
      { host: safeHost(this.dashboardUrl), path: safePath(this.dashboardUrl) },
      "Checking Strava session"
    );

    try {
      page = await this.browserEngine.openPage(this.dashboardUrl);
      await page.waitForLoadState("domcontentloaded", { timeout: 5000 }).catch(() => undefined);

      const result = await classifySessionPage(page);

      if (result.state === "verification_required" || result.state === "error") {
        await this.browserEngine.takeScreenshot(page, `session-${result.state}`);
      }

      this.logger.info(
        {
          state: result.state,
          host: safeHost(result.currentUrl),
          path: safePath(result.currentUrl),
          durationMs: Date.now() - startedAt,
          reason: result.reason
        },
        "Strava session check completed"
      );

      return result;
    } catch (error) {
      const result: SessionCheckResult = {
        state: "error",
        checkedAt: new Date().toISOString(),
        currentUrl: page?.url() ?? "",
        reason: error instanceof Error ? error.message : "technical session check error"
      };

      if (page) {
        await this.browserEngine
          .takeScreenshot(page, "session-technical-error")
          .catch(() => undefined);
      }

      this.logger.error(
        {
          state: result.state,
          host: safeHost(result.currentUrl),
          path: safePath(result.currentUrl),
          durationMs: Date.now() - startedAt,
          reason: result.reason
        },
        "Strava session check failed"
      );

      throw new SessionCheckTechnicalError("Technical session check error", result, error);
    } finally {
      await this.browserEngine.close();
    }
  }
}

function safeHost(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return "";
  }
}

function safePath(url: string): string {
  try {
    return new URL(url).pathname;
  } catch {
    return "";
  }
}
