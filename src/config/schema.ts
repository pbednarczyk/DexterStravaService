import { z } from "zod";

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
  })
});

export type AppConfig = z.infer<typeof configSchema>;
