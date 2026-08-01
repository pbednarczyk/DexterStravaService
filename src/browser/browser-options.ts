import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright";
import type { AppConfig } from "../config/schema.js";

type PersistentContextOptions = NonNullable<Parameters<typeof chromium.launchPersistentContext>[1]>;

export type BrowserLaunchSettings = {
  profilePath: string;
  screenshotPath: string;
  navigationTimeoutMs: number;
  options: PersistentContextOptions;
};

export function buildBrowserLaunchSettings(config: AppConfig): BrowserLaunchSettings {
  const profilePath = resolve(config.browser.profilePath);
  const screenshotPath = resolve(config.paths.dataDir, "screenshots");

  mkdirSync(profilePath, { recursive: true });
  mkdirSync(screenshotPath, { recursive: true });

  return {
    profilePath,
    screenshotPath,
    navigationTimeoutMs: config.browser.navigationTimeoutMs,
    options: {
      headless: config.browser.headless,
      viewport: config.browser.viewport
    }
  };
}

export function safeScreenshotReason(reason: string): string {
  const safeReason = reason
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return safeReason || "diagnostic";
}

export function buildScreenshotFilename(reason: string, date = new Date()): string {
  const timestamp = date.toISOString().replace(/[:.]/g, "-");
  return `${timestamp}-${safeScreenshotReason(reason)}.png`;
}
