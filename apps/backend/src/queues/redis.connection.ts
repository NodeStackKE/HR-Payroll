import type { Redis } from "ioredis";
import { createRedisClient } from "../config/redis.js";

export interface RedisHealthStatus {
  connected: boolean;
  status: string;
  latencyMs?: number;
  error?: string;
}

export const redisConnection: Redis = createRedisClient();

redisConnection.on("connect", () => {
  if (process.env.NODE_ENV !== "test") {
    console.log("[Redis] Connected to Redis server");
  }
});

redisConnection.on("ready", () => {
  if (process.env.NODE_ENV !== "test") {
    console.log("[Redis] Client ready");
  }
});

redisConnection.on("close", () => {
  if (process.env.NODE_ENV !== "test") {
    console.log("[Redis] Connection closed");
  }
});

export async function checkRedisHealth(
  client: Redis = redisConnection
): Promise<RedisHealthStatus> {
  const start = Date.now();

  try {
    if (client.status === "wait") {
      await client.connect();
    }

    const pong = await client.ping();
    const latencyMs = Date.now() - start;

    return {
      connected: pong === "PONG",
      status: client.status,
      latencyMs,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unknown Redis connection error";

    return {
      connected: false,
      status: client.status,
      error: message,
    };
  }
}

export async function closeRedisConnection(
  client: Redis = redisConnection
): Promise<void> {
  if (client.status === "end" || client.status === "wait") {
    return;
  }

  try {
    await client.quit();
  } catch {
    client.disconnect();
  }
}
