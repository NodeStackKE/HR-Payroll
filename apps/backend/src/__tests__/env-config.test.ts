import { describe, expect, it } from "vitest";
import { env, parseEnv } from "../config/index.js";

describe("Backend Configuration & Environment Management (BE-002)", () => {
  describe("Valid environment configuration", () => {
    it("parses valid required variables and applies sensible development defaults", () => {
      const parsed = parseEnv({
        DATABASE_URL: "postgresql://postgres:password@localhost:5432/payroll",
      });

      expect(parsed.NODE_ENV).toBe("development");
      expect(parsed.PORT).toBe(4000);
      expect(parsed.DATABASE_URL).toBe(
        "postgresql://postgres:password@localhost:5432/payroll"
      );
      expect(parsed.REDIS_URL).toBe("redis://localhost:6379");
      expect(parsed.CORS_ORIGINS).toBe("http://localhost:3000");
    });

    it("accepts explicit overrides for PORT, NODE_ENV, REDIS_URL, and CORS_ORIGINS", () => {
      const parsed = parseEnv({
        NODE_ENV: "production",
        PORT: "8080",
        DATABASE_URL: "postgres://user:pass@db.internal:5432/payroll_prod",
        REDIS_URL: "rediss://redis.internal:6379",
        CORS_ORIGINS: "https://app.example.com,https://admin.example.com",
      });

      expect(parsed.NODE_ENV).toBe("production");
      expect(parsed.PORT).toBe(8080);
      expect(parsed.REDIS_URL).toBe("rediss://redis.internal:6379");
      expect(parsed.CORS_ORIGINS).toBe(
        "https://app.example.com,https://admin.example.com"
      );
    });

    it("exports the validated runtime env object", () => {
      expect(env).toBeDefined();
      expect(typeof env.PORT).toBe("number");
    });
  });

  describe("Missing required variables", () => {
    it("throws a clear error when DATABASE_URL is missing", () => {
      expect(() => parseEnv({})).toThrow(/DATABASE_URL/i);
    });

    it("throws a clear error when DATABASE_URL is empty or whitespace", () => {
      expect(() => parseEnv({ DATABASE_URL: "   " })).toThrow(
        /DATABASE_URL is required/i
      );
    });
  });

  describe("Invalid variable formats", () => {
    it("rejects non-numeric or out-of-range PORT values", () => {
      expect(() =>
        parseEnv({
          DATABASE_URL: "postgresql://postgres:password@localhost:5432/payroll",
          PORT: "not-a-port",
        })
      ).toThrow(/PORT/i);

      expect(() =>
        parseEnv({
          DATABASE_URL: "postgresql://postgres:password@localhost:5432/payroll",
          PORT: "70000",
        })
      ).toThrow(/PORT/i);
    });

    it("rejects unsupported NODE_ENV values", () => {
      expect(() =>
        parseEnv({
          DATABASE_URL: "postgresql://postgres:password@localhost:5432/payroll",
          NODE_ENV: "staging",
        })
      ).toThrow(/NODE_ENV/i);
    });

    it("rejects malformed DATABASE_URL and REDIS_URL values", () => {
      expect(() =>
        parseEnv({
          DATABASE_URL: "mysql://localhost:3306/payroll",
        })
      ).toThrow(/DATABASE_URL/i);

      expect(() =>
        parseEnv({
          DATABASE_URL: "postgresql://postgres:password@localhost:5432/payroll",
          REDIS_URL: "https://not-redis.example.com",
        })
      ).toThrow(/REDIS_URL/i);
    });
  });
});
