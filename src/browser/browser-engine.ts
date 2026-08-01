import { join } from "node:path";
import { chromium, type BrowserContext, type Page } from "playwright";
import type { FastifyBaseLogger } from "fastify";
import type { AppConfig } from "../config/schema.js";
import { BrowserProfileInUseError } from "./browser-errors.js";
import { buildBrowserLaunchSettings, buildScreenshotFilename } from "./browser-options.js";

type PersistentContextLauncher = typeof chromium.launchPersistentContext;

const activeProfiles = new Set<string>();

export class BrowserEngine {
  private context: BrowserContext | null = null;
  private profilePath: string | null = null;

  constructor(
    private readonly config: AppConfig,
    private readonly logger: FastifyBaseLogger,
    private readonly launchPersistentContext: PersistentContextLauncher = (...args) =>
      chromium.launchPersistentContext(...args)
  ) {}

  async start(): Promise<BrowserContext> {
    if (this.context) {
      throw new BrowserProfileInUseError(this.profilePath ?? this.config.browser.profilePath);
    }

    const settings = buildBrowserLaunchSettings(this.config);

    if (activeProfiles.has(settings.profilePath)) {
      throw new BrowserProfileInUseError(settings.profilePath);
    }

    activeProfiles.add(settings.profilePath);
    this.profilePath = settings.profilePath;
    this.logger.info(
      { headless: this.config.browser.headless, profilePath: settings.profilePath },
      "Starting Chromium persistent context"
    );

    try {
      const context = await this.launchPersistentContext(settings.profilePath, settings.options);
      context.setDefaultNavigationTimeout(settings.navigationTimeoutMs);
      context.once("close", () => this.releaseProfile());
      this.context = context;
      return context;
    } catch (error) {
      this.releaseProfile();
      throw error;
    }
  }

  async openPage(url?: string): Promise<Page> {
    const context = await this.start();
    const page = await context.newPage();

    if (url) {
      await page.goto(url);
    }

    return page;
  }

  async takeScreenshot(page: Page, reason: string): Promise<string> {
    const settings = buildBrowserLaunchSettings(this.config);
    const path = join(settings.screenshotPath, buildScreenshotFilename(reason));
    await page.screenshot({ path, fullPage: true });
    return path;
  }

  async close(): Promise<void> {
    if (!this.context) {
      this.releaseProfile();
      return;
    }

    this.logger.info("Closing Chromium persistent context");
    const context = this.context;
    this.context = null;
    await context.close();
    this.releaseProfile();
  }

  private releaseProfile(): void {
    if (this.profilePath) {
      activeProfiles.delete(this.profilePath);
      this.profilePath = null;
    }

    this.context = null;
  }
}
