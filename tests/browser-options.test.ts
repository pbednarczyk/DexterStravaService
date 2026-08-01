import { existsSync } from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildBrowserLaunchSettings,
  buildScreenshotFilename,
  safeScreenshotReason
} from "../src/browser/browser-options.js";
import type { AppConfig } from "../src/config/schema.js";

function testConfig(root: string): AppConfig {
  return {
    server: {
      host: "127.0.0.1",
      port: 3000
    },
    logging: {
      level: "silent"
    },
    paths: {
      dataDir: join(root, "data"),
      logsDir: join(root, "logs")
    },
    browser: {
      headless: true,
      profilePath: join(root, "profile"),
      navigationTimeoutMs: 12345,
      viewport: {
        width: 1000,
        height: 700
      }
    }
  };
}

describe("browser options", () => {
  it("builds persistent context settings and creates required directories", () => {
    const root = mkdtempSync(join(tmpdir(), "dexter-browser-options-"));
    const config = testConfig(root);

    const settings = buildBrowserLaunchSettings(config);

    expect(settings.profilePath).toBe(config.browser.profilePath);
    expect(settings.screenshotPath).toBe(join(config.paths.dataDir, "screenshots"));
    expect(settings.navigationTimeoutMs).toBe(12345);
    expect(settings.options).toEqual({
      headless: true,
      viewport: {
        width: 1000,
        height: 700
      }
    });
    expect(existsSync(settings.profilePath)).toBe(true);
    expect(existsSync(settings.screenshotPath)).toBe(true);
  });

  it("generates safe screenshot filenames", () => {
    const date = new Date("2026-08-01T12:34:56.789Z");

    expect(safeScreenshotReason(" Login failed: #1 ")).toBe("login-failed-1");
    expect(safeScreenshotReason("!!!")).toBe("diagnostic");
    expect(buildScreenshotFilename(" Login failed: #1 ", date)).toBe(
      "2026-08-01T12-34-56-789Z-login-failed-1.png"
    );
  });
});
