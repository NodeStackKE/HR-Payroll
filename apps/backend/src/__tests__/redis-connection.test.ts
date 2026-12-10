import { afterAll, describe, expect, it } from "vitest";
import {
  createRedisClient,
  getRedisConfig,
  getRedisUrl,
} from "../config/redis.js";
import {
  checkRedisHealth,
  closeRedisConnection,
  redisConnection,
} from "../queues/index.js";

describe("Redis Connection Foundation (BE-003)", () => {
  afterAll(async () => {
    await closeRedisConnection(redisConnection);
  });

  describe("Configuration & Environment Variables", () => {
    it("defaults to redis://localhost:6379 when REDIS_URL is not set", () => {
      expect(getRedisUrl({})).toBe("redis://localhost:6379");
    });

    it("reads custom REDIS_URL from environment variables", () => {
      const url = getRedisUrl({ REDIS_URL: "redis://redis-host:6380" });
      expect(url).toBe("redis://redis-host:6380");
    });

    it("rejects invalid Redis URL protocols", () => {
      expect(() => getRedisUrl({ REDIS_URL: "http://localhost:6379" })).toThrow(
        /REDIS_URL must start with redis:\/\/ or rediss:\/\//
      );
    });

    it("configures BullMQ-compatible options (maxRetriesPerRequest: null, lazyConnect: true)", () => {
      const config = getRedisConfig({ REDIS_URL: "redis://localhost:6379" });
      expect(config.url).toBe("redis://localhost:6379");
      expect(config.options.maxRetriesPerRequest).toBeNull();
      expect(config.options.lazyConnect).toBe(true);
    });
  });

  describe("Successful Redis Connection & Health Verification", () => {
    it("connects to Redis and verifies health via PING", async () => {
      const health = await checkRedisHealth(redisConnection);

      expect(health.connected).toBe(true);
      expect(health.status).toBe("ready");
      expect(typeof health.latencyMs).toBe("number");
      expect(health.error).toBeUndefined();
    });

    it("supports basic read/write verification on the shared connection", async () => {
      const testKey = "be003:health:test";
      await redisConnection.set(testKey, "ok", "EX", 10);
      const value = await redisConnection.get(testKey);
      await redisConnection.del(testKey);

      expect(value).toBe("ok");
    });
  });

  describe("Graceful Connection Failure Handling", () => {
    it("handles unreachable Redis server gracefully without throwing unhandled errors", async () => {
      const unreachableClient = createRedisClient(
        { REDIS_URL: "redis://127.0.0.1:6399" },
        {
          connectTimeout: 500,
          retryStrategy: () => null,
        }
      );

      const health = await checkRedisHealth(unreachableClient);

      expect(health.connected).toBe(false);
      expect(typeof health.error).toBe("string");
      expect(health.error!.length).toBeGreaterThan(0);

      await closeRedisConnection(unreachableClient);
    });
  });
});
