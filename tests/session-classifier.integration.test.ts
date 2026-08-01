import { readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { classifySessionPage } from "../src/session/session-classifier.js";

describe("session classifier fixtures", () => {
  let browser: Awaited<ReturnType<typeof chromium.launch>>;

  beforeAll(async () => {
    browser = await chromium.launch({ headless: true });
  });

  afterAll(async () => {
    await browser.close();
  });

  it.each([
    ["authenticated.html", "authenticated"],
    ["login.html", "login_required"],
    ["verification.html", "verification_required"],
    ["unknown.html", "error"]
  ] as const)("classifies %s as %s", async (fixture, expectedState) => {
    const page = await browser.newPage();
    const html = readFileSync(join("tests", "fixtures", fixture), "utf8");

    await page.setContent(html);
    const result = await classifySessionPage(page);
    await page.close();

    expect(result.state).toBe(expectedState);
  });
});
