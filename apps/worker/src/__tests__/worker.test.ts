import { describe, expect, it, vi } from "vitest";
import { parseWorkerEnv } from "../config/env.js";
import { createWorkerLogger } from "../config/logger.js";
import { getWorkerRedisConfig } from "../redis/connection.js";
import { startWorker } from "../index.js";

describe("Worker application bootstrap (WORKER-001)", () => {
  it("parses worker environment independently of HTTP PORT and DATABASE_URL", () => {
    const parsed = parseWorkerEnv({
      NODE_ENV: "development",
      REDIS_URL: "redis://localhost:6379",
      WORKER_CONCURRENCY: "8",
    });

    expect(parsed.NODE_ENV).toBe("development");
    expect(parsed.REDIS_URL).toBe("redis://localhost:6379");
    expect(parsed.WORKER_CONCURRENCY).toBe(8);
  });

  it("rejects invalid REDIS_URL values", () => {
    expect(() =>
      parseWorkerEnv({
        REDIS_URL: "http://not-redis:6379",
      })
    ).toThrow(/Invalid worker environment configuration/);
  });

  it("configures ioredis with maxRetriesPerRequest: null for BullMQ", () => {
    const cfg = getWorkerRedisConfig("redis://localhost:6379");
    expect(cfg.url).toBe("redis://localhost:6379");
    expect(cfg.options.maxRetriesPerRequest).toBeNull();
  });

  it("starts and shuts down gracefully without starting an HTTP server", async () => {
    const log = createWorkerLogger(true);
    const infoSpy = vi.spyOn(log, "info");

    const runtime = await startWorker(
      {
        NODE_ENV: "test",
        REDIS_URL: "redis://127.0.0.1:6399",
        WORKER_CONCURRENCY: "2",
      },
      log
    );

    await runtime.shutdown("SIGTERM");
    expect(infoSpy).toHaveBeenCalledWith(
      "Worker initialized and listening for BullMQ jobs (no HTTP server)"
    );
    expect(infoSpy).toHaveBeenCalledWith("Worker shutdown complete");
  });
});
