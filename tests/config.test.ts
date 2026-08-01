import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { loadConfig } from "../src/config/index.js";

describe("loadConfig", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("loads YAML config and applies environment overrides", () => {
    const dir = mkdtempSync(join(tmpdir(), "dexter-strava-"));
    const configPath = join(dir, "config.yaml");

    writeFileSync(
      configPath,
      [
        "server:",
        "  host: 127.0.0.1",
        "  port: 8080",
        "logging:",
        "  level: debug",
        "paths:",
        "  dataDir: /tmp/data",
        "  logsDir: /tmp/logs",
        "browser:",
        "  headless: true",
        "  profilePath: /tmp/profile",
        "  navigationTimeoutMs: 10000",
        "  viewport:",
        "    width: 1280",
        "    height: 720"
      ].join("\n")
    );

    vi.stubEnv("PORT", "3001");
    vi.stubEnv("LOG_LEVEL", "warn");
    vi.stubEnv("BROWSER_HEADLESS", "false");
    vi.stubEnv("BROWSER_NAVIGATION_TIMEOUT_MS", "30000");

    expect(loadConfig(configPath)).toEqual({
      server: {
        host: "127.0.0.1",
        port: 3001
      },
      logging: {
        level: "warn"
      },
      paths: {
        dataDir: "/tmp/data",
        logsDir: "/tmp/logs"
      },
      browser: {
        headless: false,
        profilePath: "/tmp/profile",
        navigationTimeoutMs: 30000,
        viewport: {
          width: 1280,
          height: 720
        }
      }
    });
  });
});
