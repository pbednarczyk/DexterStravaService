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

describe("GET /health", () => {
  it("returns service health status", async () => {
    const app = buildApp(config, createLogger(config));

    const response = await app.inject({
      method: "GET",
      url: "/health"
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      status: "ok",
      service: "dexter-strava"
    });
  });
});
