import { afterAll, beforeAll } from "vitest";

process.env.NODE_ENV = process.env.NODE_ENV || "test";
process.env.PORT = process.env.PORT || "4000";
process.env.DATABASE_URL =
  process.env.DATABASE_URL ||
  "postgresql://postgres:password@localhost:5432/payroll?schema=public";
process.env.REDIS_URL =
  process.env.REDIS_URL || "redis://localhost:6379";

beforeAll(() => {
  // Global backend test suite initialization
});

afterAll(() => {
  // Global backend test suite cleanup
});
