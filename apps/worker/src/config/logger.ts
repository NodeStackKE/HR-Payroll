export type LogLevel = "info" | "warn" | "error";

export interface WorkerLogger {
  info: (message: string, meta?: Record<string, unknown>) => void;
  warn: (message: string, meta?: Record<string, unknown>) => void;
  error: (message: string, meta?: Record<string, unknown>) => void;
}

function formatMessage(
  level: LogLevel,
  message: string,
  meta?: Record<string, unknown>
): string {
  const timestamp = new Date().toISOString();
  const base = `${timestamp} [${level.toUpperCase()}] [worker] ${message}`;
  if (!meta || Object.keys(meta).length === 0) {
    return base;
  }
  return `${base} ${JSON.stringify(meta)}`;
}

export function createWorkerLogger(isTest = false): WorkerLogger {
  return {
    info(message: string, meta?: Record<string, unknown>) {
      if (!isTest) {
        console.log(formatMessage("info", message, meta));
      }
    },
    warn(message: string, meta?: Record<string, unknown>) {
      if (!isTest) {
        console.warn(formatMessage("warn", message, meta));
      }
    },
    error(message: string, meta?: Record<string, unknown>) {
      if (!isTest) {
        console.error(formatMessage("error", message, meta));
      }
    },
  };
}

export const logger: WorkerLogger = createWorkerLogger(
  process.env.NODE_ENV === "test"
);
