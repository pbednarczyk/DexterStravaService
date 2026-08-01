import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import YAML from "yaml";
import { type AppConfig, configSchema } from "./schema.js";

type RawConfig = Record<string, unknown>;

const DEFAULT_CONFIG: AppConfig = {
  server: {
    host: "0.0.0.0",
    port: 3000
  },
  logging: {
    level: "info"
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

function readYamlConfig(configPath: string): RawConfig {
  if (!existsSync(configPath)) {
    return {};
  }

  const fileContent = readFileSync(configPath, "utf8");
  const parsed = YAML.parse(fileContent);
  return parsed && typeof parsed === "object" ? (parsed as RawConfig) : {};
}

function mergeConfig(fileConfig: RawConfig): RawConfig {
  return {
    ...DEFAULT_CONFIG,
    ...fileConfig,
    server: {
      ...DEFAULT_CONFIG.server,
      ...(typeof fileConfig.server === "object" ? fileConfig.server : {}),
      host: process.env.HOST ?? (fileConfig.server as { host?: unknown } | undefined)?.host,
      port: process.env.PORT ?? (fileConfig.server as { port?: unknown } | undefined)?.port
    },
    logging: {
      ...DEFAULT_CONFIG.logging,
      ...(typeof fileConfig.logging === "object" ? fileConfig.logging : {}),
      level: process.env.LOG_LEVEL ?? (fileConfig.logging as { level?: unknown } | undefined)?.level
    },
    paths: {
      ...DEFAULT_CONFIG.paths,
      ...(typeof fileConfig.paths === "object" ? fileConfig.paths : {})
    },
    browser: {
      ...DEFAULT_CONFIG.browser,
      ...(typeof fileConfig.browser === "object" ? fileConfig.browser : {}),
      headless:
        process.env.BROWSER_HEADLESS ??
        (fileConfig.browser as { headless?: unknown } | undefined)?.headless,
      profilePath:
        process.env.BROWSER_PROFILE_PATH ??
        (fileConfig.browser as { profilePath?: unknown } | undefined)?.profilePath,
      navigationTimeoutMs:
        process.env.BROWSER_NAVIGATION_TIMEOUT_MS ??
        (fileConfig.browser as { navigationTimeoutMs?: unknown } | undefined)?.navigationTimeoutMs,
      viewport: {
        ...DEFAULT_CONFIG.browser.viewport,
        ...(typeof (fileConfig.browser as { viewport?: unknown } | undefined)?.viewport === "object"
          ? (fileConfig.browser as { viewport: object }).viewport
          : {}),
        width:
          process.env.BROWSER_VIEWPORT_WIDTH ??
          (fileConfig.browser as { viewport?: { width?: unknown } } | undefined)?.viewport?.width,
        height:
          process.env.BROWSER_VIEWPORT_HEIGHT ??
          (fileConfig.browser as { viewport?: { height?: unknown } } | undefined)?.viewport?.height
      }
    }
  };
}

export function loadConfig(
  configPath = process.env.CONFIG_PATH ?? "config/config.yaml"
): AppConfig {
  const resolvedPath = resolve(configPath);
  const fileConfig = readYamlConfig(resolvedPath);
  return configSchema.parse(mergeConfig(fileConfig));
}
