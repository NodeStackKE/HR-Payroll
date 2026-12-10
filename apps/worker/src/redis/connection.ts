import { Redis, type RedisOptions } from "ioredis";
import type { WorkerLogger } from "../config/logger.js";

export interface WorkerRedisConfig {
  url: string;
  options: RedisOptions;
}

export function getWorkerRedisConfig(
  redisUrl: string,
  overrides: RedisOptions = {}
): WorkerRedisConfig {
  const options: RedisOptions = {
    // BullMQ requires maxRetriesPerRequest to be null on worker/queue connections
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

  return { url: redisUrl, options };
}

export function createWorkerRedisClient(
  redisUrl: string,
  log: WorkerLogger,
  overrides: RedisOptions = {}
): Redis {
  const { url, options } = getWorkerRedisConfig(redisUrl, overrides);
  const client = new Redis(url, options);

  client.on("connect", () => {
    log.info("Redis TCP connection established");
  });

  client.on("ready", () => {
    log.info("Redis client ready");
  });

  client.on("error", (err: Error) => {
    log.warn("Redis connection error", { error: err.message });
  });

  client.on("close", () => {
    log.info("Redis connection closed");
  });

  return client;
}

export async function pingRedis(client: Redis): Promise<boolean> {
  if (client.status === "wait") {
    await client.connect();
  }
  const pong = await client.ping();
  return pong === "PONG";
}

export async function closeWorkerRedis(
  client: Redis,
  log: WorkerLogger
): Promise<void> {
  if (client.status === "end" || client.status === "wait") {
    return;
  }

  try {
    await client.quit();
    log.info("Redis connection closed cleanly");
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    log.warn("Redis quit failed; disconnecting immediately", { error: message });
    client.disconnect();
  }
}
