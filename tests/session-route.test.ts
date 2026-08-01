import { describe, expect, it } from "vitest";
import { buildApp } from "../src/app.js";
import type { AppConfig } from "../src/config/schema.js";
import { createLogger } from "../src/logger.js";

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

describe("POST /api/v1/session/check", () => {
  it("registers the route", async () => {
    const app = buildApp(config, createLogger(config));
    await app.ready();

    expect(
      app.hasRoute({
        method: "POST",
        url: "/api/v1/session/check"
      })
    ).toBe(true);

    await app.close();
  });

  it("does not expose session check on GET", async () => {
    const app = buildApp(config, createLogger(config));

    const response = await app.inject({
      method: "GET",
      url: "/api/v1/session/check"
    });

    expect(response.statusCode).toBe(404);
  });
});
