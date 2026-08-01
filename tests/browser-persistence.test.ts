import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";
import { describe, expect, it } from "vitest";

describe("Playwright persistent context", () => {
  it("keeps localStorage between context restarts", async () => {
    const profilePath = mkdtempSync(join(tmpdir(), "dexter-playwright-profile-"));
    const origin = "http://dexter.local";

    const firstContext = await chromium.launchPersistentContext(profilePath, {
      headless: true
    });
    await firstContext.route(`${origin}/**`, async (route) => {
      await route.fulfill({
        contentType: "text/html",
        body: "<!doctype html><title>dexter test</title>"
      });
    });
    const firstPage = await firstContext.newPage();
    await firstPage.goto(`${origin}/first`, {
      waitUntil: "load"
    });
    await firstPage.evaluate(() => localStorage.setItem("dexter-test", "persisted"));
    await firstContext.close();

    const secondContext = await chromium.launchPersistentContext(profilePath, {
      headless: true
    });
    await secondContext.route(`${origin}/**`, async (route) => {
      await route.fulfill({
        contentType: "text/html",
        body: "<!doctype html><title>dexter test</title>"
      });
    });
    const secondPage = await secondContext.newPage();
    await secondPage.goto(`${origin}/second`, {
      waitUntil: "load"
    });
    const value = await secondPage.evaluate(() => localStorage.getItem("dexter-test"));
    await secondContext.close();

    expect(value).toBe("persisted");
  });
});
