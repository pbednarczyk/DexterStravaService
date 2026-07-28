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
