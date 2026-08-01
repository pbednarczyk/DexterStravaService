import { EventEmitter } from "node:events";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { BrowserEngine } from "../src/browser/browser-engine.js";
import { BrowserProfileInUseError } from "../src/browser/browser-errors.js";
import type { AppConfig } from "../src/config/schema.js";
import { createLogger } from "../src/logger.js";

class FakeContext extends EventEmitter {
  setDefaultNavigationTimeout = vi.fn();
  newPage = vi.fn(async () => ({ goto: vi.fn() }));
  close = vi.fn(async () => {
    this.emit("close");
  });
}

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
      navigationTimeoutMs: 30000,
      viewport: {
        width: 1440,
        height: 900
      }
    }
  };
}

describe("BrowserEngine", () => {
  it("blocks parallel use of the same persistent profile", async () => {
    const config = testConfig(mkdtempSync(join(tmpdir(), "dexter-browser-engine-")));
    const context = new FakeContext();
    const launch = vi.fn(async () => context);
    const logger = createLogger(config);
    const firstEngine = new BrowserEngine(config, logger, launch as never);
    const secondEngine = new BrowserEngine(config, logger, launch as never);

    await firstEngine.start();

    await expect(secondEngine.start()).rejects.toBeInstanceOf(BrowserProfileInUseError);
    await firstEngine.close();
  });

  it("resets state after close", async () => {
    const config = testConfig(mkdtempSync(join(tmpdir(), "dexter-browser-engine-")));
    const firstContext = new FakeContext();
    const secondContext = new FakeContext();
    const launch = vi.fn().mockResolvedValueOnce(firstContext).mockResolvedValueOnce(secondContext);
    const engine = new BrowserEngine(config, createLogger(config), launch as never);

    await engine.start();
    await engine.close();
    await engine.start();
    await engine.close();

    expect(launch).toHaveBeenCalledTimes(2);
    expect(firstContext.close).toHaveBeenCalledTimes(1);
    expect(secondContext.close).toHaveBeenCalledTimes(1);
  });
});
