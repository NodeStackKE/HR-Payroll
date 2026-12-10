import { Redis, type RedisOptions } from "ioredis";
import { z } from "zod";

const DEFAULT_REDIS_URL = "redis://localhost:6379";

const redisUrlSchema = z
  .string()
  .min(1, "REDIS_URL cannot be empty")
  .refine(
    (value) => value.startsWith("redis://") || value.startsWith("rediss://"),
    "REDIS_URL must start with redis:// or rediss://"
  );

export interface RedisConfig {
  url: string;
  options: RedisOptions;
}

export function getRedisUrl(env: NodeJS.ProcessEnv = process.env): string {
  const rawUrl = env.REDIS_URL?.trim() || DEFAULT_REDIS_URL;
  return redisUrlSchema.parse(rawUrl);
}

export function getRedisConfig(
  env: NodeJS.ProcessEnv = process.env,
  overrides: RedisOptions = {}
): RedisConfig {
  const url = getRedisUrl(env);

  const options: RedisOptions = {
    // Required by BullMQ for blocking commands
    maxRetriesPerRequest: null,
    enableReadyCheck: true,
    lazyConnect: true,
    connectTimeout: 5000,
    retryStrategy(times: number) {
      if (times > 5) {
        return null;
      }
      return Math.min(times * 200, 2000);
    },
    ...overrides,
  };

  return { url, options };
}

export function createRedisClient(
  env: NodeJS.ProcessEnv = process.env,
  overrides: RedisOptions = {}
): Redis {
  const { url, options } = getRedisConfig(env, overrides);
  const client = new Redis(url, options);

  // Prevent unhandled 'error' event crashes when Redis is unreachable
  client.on("error", (err: Error) => {
    if (process.env.NODE_ENV !== "test") {
      console.warn(`[Redis] Connection error: ${err.message}`);
    }
  });

  return client;
}
