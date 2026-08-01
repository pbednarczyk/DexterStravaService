import { once } from "node:events";
import { createInterface } from "node:readline";
import type { Page } from "playwright";
import { BrowserEngine } from "../browser/browser-engine.js";
import { loadConfig } from "../config/index.js";
import type { AppConfig } from "../config/schema.js";
import { createLogger } from "../logger.js";

const STRAVA_LOGIN_URL = "https://www.strava.com/login";

function forceHeaded(config: AppConfig): AppConfig {
  return {
    ...config,
    browser: {
      ...config.browser,
      headless: false
    }
  };
}

async function waitForStopSignal(): Promise<void> {
  const readline = createInterface({
    input: process.stdin,
    output: process.stdout
  });

  console.log("Chromium is open. Log in manually, then close the browser or press Enter here.");

  await Promise.race([once(readline, "line"), once(process, "SIGINT"), once(process, "SIGTERM")]);

  readline.close();
}

async function waitForPageClose(page: Page): Promise<void> {
  await page.waitForEvent("close");
}

const config = forceHeaded(loadConfig());
const logger = createLogger(config);
const engine = new BrowserEngine(config, logger);

function errorDetails(error: unknown): Record<string, unknown> {
  if (!(error instanceof Error)) {
    return { error };
  }

  return {
    name: error.name,
    message: error.message,
    stack: error.stack
  };
}

try {
  const page = await engine.openPage(STRAVA_LOGIN_URL);
  await Promise.race([waitForStopSignal(), waitForPageClose(page)]);
} catch (error) {
  logger.error(errorDetails(error), "Manual login session failed");
  process.exitCode = 1;
} finally {
  await engine.close();
}
