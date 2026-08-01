import { z } from "zod";

const booleanFromEnv = z.preprocess((value) => {
  if (typeof value !== "string") {
    return value;
  }

  if (value.toLowerCase() === "true") {
    return true;
  }

  if (value.toLowerCase() === "false") {
    return false;
  }

  return value;
}, z.boolean());

export const configSchema = z.object({
  server: z.object({
    host: z.string().min(1).default("0.0.0.0"),
    port: z.coerce.number().int().positive().max(65535).default(3000)
  }),
  logging: z.object({
    level: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info")
  }),
  paths: z.object({
    dataDir: z.string().min(1).default("./data"),
    logsDir: z.string().min(1).default("./logs")
  }),
  browser: z.object({
    headless: booleanFromEnv.default(true),
    profilePath: z.string().min(1).default("./data/browser-profile"),
    navigationTimeoutMs: z.coerce.number().int().positive().default(30000),
    viewport: z.object({
      width: z.coerce.number().int().positive().default(1440),
      height: z.coerce.number().int().positive().default(900)
    })
  })
});

export type AppConfig = z.infer<typeof configSchema>;
