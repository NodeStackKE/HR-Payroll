import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

export const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce
    .number({ invalid_type_error: "PORT must be a valid number" })
    .int("PORT must be an integer")
    .min(1, "PORT must be greater than 0")
    .max(65535, "PORT must be 65535 or less")
    .default(4000),
  DATABASE_URL: z
    .string({ required_error: "DATABASE_URL is required" })
    .trim()
    .min(1, "DATABASE_URL is required")
    .refine(
      (val) => val.startsWith("postgresql://") || val.startsWith("postgres://"),
      "DATABASE_URL must be a valid PostgreSQL connection string"
    ),
  REDIS_URL: z
    .string()
    .trim()
    .min(1, "REDIS_URL cannot be empty")
    .refine(
      (val) => val.startsWith("redis://") || val.startsWith("rediss://"),
      "REDIS_URL must start with redis:// or rediss://"
    )
    .default("redis://localhost:6379"),
  CORS_ORIGINS: z
    .string()
    .trim()
    .min(1, "CORS_ORIGINS cannot be empty")
    .default("http://localhost:3000"),
});

export type AppEnv = z.infer<typeof envSchema>;

export function parseEnv(source: Record<string, string | undefined>): AppEnv {
  const result = envSchema.safeParse(source);

  if (!result.success) {
    const formattedIssues = result.error.issues
      .map((issue) => {
        const field = issue.path.join(".") || "env";
        return `  - ${field}: ${issue.message}`;
      })
      .join("\n");

    throw new Error(
      `Invalid backend environment configuration:\n${formattedIssues}`
    );
  }

  return result.data;
}

let cachedEnv: AppEnv | null = null;

export function getEnv(source: Record<string, string | undefined> = process.env): AppEnv {
  if (source === process.env && cachedEnv) {
    return cachedEnv;
  }

  const parsed = parseEnv(source);
  if (source === process.env) {
    cachedEnv = parsed;
  }
  return parsed;
}

export const env: AppEnv = new Proxy({} as AppEnv, {
  get(_target, prop: keyof AppEnv) {
    return getEnv()[prop];
  },
});
