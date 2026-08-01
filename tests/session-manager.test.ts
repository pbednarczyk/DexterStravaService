import { describe, expect, it, vi } from "vitest";
import { SessionManager } from "../src/session/session-manager.js";
import { createLogger } from "../src/logger.js";
import type { AppConfig } from "../src/config/schema.js";

const config: AppConfig = {
  server: {
    host: "127.0.0.1",
    port: 3000
  },
  logging: {
    level: "silent"
  },
  paths: {
    dataDir: "./data",
    logsDir: "./logs"
  },
  browser: {
    headless: true,
    profilePath: "./data/browser-profile",
    navigationTimeoutMs: 30000,
    viewport: {
      width: 1440,
      height: 900
    }
  }
};

describe("SessionManager", () => {
  it("closes BrowserEngine in finally", async () => {
    const page = {
      url: vi.fn(() => "https://www.strava.com/dashboard"),
      waitForLoadState: vi.fn(async () => undefined),
      locator: vi.fn(() => ({
        first: () => ({
          isVisible: vi.fn(async () => {
            throw new Error("selector failure");
          })
        })
      }))
    };
    const browserEngine = {
      openPage: vi.fn(async () => page),
      takeScreenshot: vi.fn(async () => "screenshot.png"),
      close: vi.fn(async () => undefined)
    };
    const manager = new SessionManager(browserEngine as never, createLogger(config));

    await expect(manager.checkSession()).resolves.toMatchObject({
      state: "error"
    });
    expect(browserEngine.takeScreenshot).toHaveBeenCalledOnce();
    expect(browserEngine.close).toHaveBeenCalledOnce();
  });
});
