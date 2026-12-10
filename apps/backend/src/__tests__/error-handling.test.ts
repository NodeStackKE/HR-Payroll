import express, { NextFunction, Request, Response } from "express";
import request from "supertest";
import { afterEach, describe, expect, it } from "vitest";
import { z } from "zod";
import { errorHandler } from "../middleware/error.middleware.js";
import { notFoundHandler } from "../middleware/not-found.middleware.js";
import { validateRequest } from "../middleware/validation.middleware.js";
import { AppError } from "../utils/app-error.js";

function createTestApp() {
  const app = express();
  app.use(express.json());

  app.get("/known-bad-request", (_req: Request, _res: Response, next: NextFunction) => {
    next(AppError.badRequest("Invalid query parameter", [{ field: "page", message: "Must be positive" }]));
  });

  app.get("/known-conflict", (_req: Request, _res: Response, next: NextFunction) => {
    next(AppError.conflict("Duplicate department code"));
  });

  app.get("/known-unprocessable", (_req: Request, _res: Response, next: NextFunction) => {
    next(AppError.unprocessableEntity("Cannot process entity state"));
  });

  const sampleSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email format"),
  });

  app.post(
    "/validated",
    validateRequest({ body: sampleSchema }),
    (req: Request, res: Response) => {
      res.status(200).json({ success: true, data: req.body });
    }
  );

  app.get("/unexpected-error", (_req: Request, _res: Response, next: NextFunction) => {
    next(new Error("Database connection pool exhausted at 10.0.0.14:5432"));
  });

  app.get("/unexpected-unknown-throw", (_req: Request, _res: Response, next: NextFunction) => {
    next("raw string failure");
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

describe("Standardized Backend Error Handling (BE-004)", () => {
  const originalEnv = process.env.NODE_ENV;

  afterEach(() => {
    process.env.NODE_ENV = originalEnv;
  });

  describe("404 Not Found handling", () => {
    it("returns a standardized 404 JSON response for unregistered routes", async () => {
      const app = createTestApp();
      const res = await request(app).get("/api/v1/non-existent-endpoint");

      expect(res.status).toBe(404);
      expect(res.body).toMatchObject({
        success: false,
        error: {
          code: "NOT_FOUND",
          message: "Route GET /api/v1/non-existent-endpoint not found",
        },
      });
    });
  });

  describe("Known application error handling (AppError)", () => {
    it("handles AppError.badRequest with status 400 and structured details", async () => {
      const app = createTestApp();
      const res = await request(app).get("/known-bad-request");

      expect(res.status).toBe(400);
      expect(res.body).toMatchObject({
        success: false,
        error: {
          code: "BAD_REQUEST",
          message: "Invalid query parameter",
          details: [{ field: "page", message: "Must be positive" }],
        },
      });
    });

    it("handles AppError.conflict with status 409", async () => {
      const app = createTestApp();
      const res = await request(app).get("/known-conflict");

      expect(res.status).toBe(409);
      expect(res.body).toMatchObject({
        success: false,
        error: {
          code: "CONFLICT",
          message: "Duplicate department code",
        },
      });
    });

    it("handles AppError.unprocessableEntity with status 422", async () => {
      const app = createTestApp();
      const res = await request(app).get("/known-unprocessable");

      expect(res.status).toBe(422);
      expect(res.body).toMatchObject({
        success: false,
        error: {
          code: "UNPROCESSABLE_ENTITY",
          message: "Cannot process entity state",
        },
      });
    });
  });

  describe("Validation error handling foundation", () => {
    it("formats Zod validation errors into a standardized 400 response", async () => {
      const app = createTestApp();
      const res = await request(app)
        .post("/validated")
        .send({ name: "A", email: "not-an-email" });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe("VALIDATION_ERROR");
      expect(res.body.error.message).toBe("Validation failed");
      expect(res.body.error.details).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: "name",
            message: "Name must be at least 2 characters",
          }),
          expect.objectContaining({
            field: "email",
            message: "Invalid email format",
          }),
        ])
      );
    });

    it("handles malformed JSON payloads with a standardized 400 response", async () => {
      const app = createTestApp();
      const res = await request(app)
        .post("/validated")
        .set("Content-Type", "application/json")
        .send('{"name": "broken-json"');

      expect(res.status).toBe(400);
      expect(res.body).toEqual({
        success: false,
        error: {
          code: "BAD_REQUEST",
          message: "Malformed JSON request payload",
        },
      });
    });
  });

  describe("Unexpected error handling & production safety", () => {
    it("catches unexpected errors with 500 INTERNAL_ERROR and hides internal details in production", async () => {
      process.env.NODE_ENV = "production";
      const app = createTestApp();
      const res = await request(app).get("/unexpected-error");

      expect(res.status).toBe(500);
      expect(res.body).toEqual({
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: "Internal server error",
        },
      });
      expect(res.body.error.stack).toBeUndefined();
      expect(JSON.stringify(res.body)).not.toContain("10.0.0.14");
    });

    it("includes diagnostic message and stack trace outside production", async () => {
      process.env.NODE_ENV = "test";
      const app = createTestApp();
      const res = await request(app).get("/unexpected-error");

      expect(res.status).toBe(500);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe("INTERNAL_ERROR");
      expect(res.body.error.message).toBe(
        "Database connection pool exhausted at 10.0.0.14:5432"
      );
      expect(typeof res.body.error.stack).toBe("string");
    });

    it("handles non-Error thrown values safely", async () => {
      process.env.NODE_ENV = "production";
      const app = createTestApp();
      const res = await request(app).get("/unexpected-unknown-throw");

      expect(res.status).toBe(500);
      expect(res.body).toEqual({
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: "Internal server error",
        },
      });
    });
  });

  describe("Error response structure consistency", () => {
    it("enforces consistent { success: false, error: { code, message } } envelope across all error responses", async () => {
      process.env.NODE_ENV = "production";
      const app = createTestApp();

      const responses = await Promise.all([
        request(app).get("/missing"),
        request(app).get("/known-bad-request"),
        request(app).get("/known-conflict"),
        request(app).post("/validated").send({}),
        request(app).get("/unexpected-error"),
      ]);

      for (const res of responses) {
        expect(res.body).toHaveProperty("success", false);
        expect(res.body).toHaveProperty("error");
        expect(typeof res.body.error.code).toBe("string");
        expect(typeof res.body.error.message).toBe("string");
        expect(Object.keys(res.body)).toEqual(["success", "error"]);
      }
    });
  });
});
