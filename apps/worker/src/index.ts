import { getWorkerEnv } from "./config/env.js";
import { logger, type WorkerLogger } from "./config/logger.js";
import {
  closeWorkerRedis,
  createWorkerRedisClient,
  pingRedis,
} from "./redis/connection.js";

export interface WorkerRuntime {
  shutdown: (signal: string) => Promise<void>;
}

export async function startWorker(
  envSource: Record<string, string | undefined> = process.env,
  log: WorkerLogger = logger
): Promise<WorkerRuntime> {
  const config = getWorkerEnv(envSource);
  log.info("Bootstrapping background worker", {
    nodeEnv: config.NODE_ENV,
    concurrency: config.WORKER_CONCURRENCY,
  });

  const redis = createWorkerRedisClient(config.REDIS_URL, log);

  try {
    const healthy = await pingRedis(redis);
    if (healthy) {
      log.info("Redis ping succeeded (PONG)");
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown Redis error";
    log.warn("Initial Redis ping did not succeed yet; worker will retry", {
      error: message,
    });
  }

  log.info("Worker initialized and listening for BullMQ jobs (no HTTP server)");

  let shuttingDown = false;
  const shutdown = async (signal: string): Promise<void> => {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;
    log.info("Received shutdown signal; shutting down worker gracefully", {
      signal,
    });
    await closeWorkerRedis(redis, log);
    log.info("Worker shutdown complete");
  };

  return { shutdown };
}

const isDirectExecution =
  typeof process.argv[1] === "string" &&
  process.argv[1].endsWith("index.ts") ||
  (typeof process.argv[1] === "string" && process.argv[1].endsWith("index.js"));

if (isDirectExecution && process.env.NODE_ENV !== "test") {
  startWorker()
    .then((runtime) => {
      const handleSignal = (signal: string) => {
        runtime
          .shutdown(signal)
          .then(() => process.exit(0))
          .catch((err) => {
            logger.error("Error during worker shutdown", {
              error: err instanceof Error ? err.message : String(err),
            });
            process.exit(1);
          });
      };

      process.once("SIGINT", () => handleSignal("SIGINT"));
      process.once("SIGTERM", () => handleSignal("SIGTERM"));
    })
    .catch((err) => {
      logger.error("Failed to bootstrap worker", {
        error: err instanceof Error ? err.message : String(err),
      });
      process.exit(1);
    });
}
