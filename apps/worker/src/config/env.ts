import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const DEFAULT_REDIS_URL = "redis://localhost:6379";

export const workerEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  REDIS_URL: z
    .string()
    .trim()
    .min(1, "REDIS_URL cannot be empty")
    .refine(
      (val) => val.startsWith("redis://") || val.startsWith("rediss://"),
      "REDIS_URL must start with redis:// or rediss://"
    )
    .default(DEFAULT_REDIS_URL),
  WORKER_CONCURRENCY: z.coerce
    .number({ invalid_type_error: "WORKER_CONCURRENCY must be a number" })
    .int("WORKER_CONCURRENCY must be an integer")
    .min(1, "WORKER_CONCURRENCY must be at least 1")
    .max(100, "WORKER_CONCURRENCY must be 100 or less")
    .default(5),
});

export type WorkerEnv = z.infer<typeof workerEnvSchema>;

export function parseWorkerEnv(
  source: Record<string, string | undefined>
): WorkerEnv {
  const result = workerEnvSchema.safeParse(source);

  if (!result.success) {
    const formattedIssues = result.error.issues
      .map((issue) => {
        const field = issue.path.join(".") || "env";
        return `  - ${field}: ${issue.message}`;
      })
      .join("\n");

    throw new Error(
      `Invalid worker environment configuration:\n${formattedIssues}`
    );
  }

  return result.data;
}

let cachedWorkerEnv: WorkerEnv | null = null;

export function getWorkerEnv(
  source: Record<string, string | undefined> = process.env
): WorkerEnv {
  if (source === process.env && cachedWorkerEnv) {
    return cachedWorkerEnv;
  }

  const parsed = parseWorkerEnv(source);
  if (source === process.env) {
    cachedWorkerEnv = parsed;
  }
  return parsed;
}
