import express, { Express } from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { errorHandler } from "../middleware/error.middleware.js";
import {
  validateBody,
  validateParams,
  validateQuery,
  validateRequest,
} from "../middleware/validation.middleware.js";
import { idParamSchema, paginationQuerySchema } from "../utils/validation.js";

function createTestApp(): Express {
  const app = express();
  app.use(express.json());

  const itemBodySchema = z.object({
    name: z.string().trim().min(1, "Name is required"),
    count: z.number().int().min(1).default(1),
  });

  app.post(
    "/items/:id",
    validateRequest({
      params: idParamSchema,
      query: paginationQuerySchema,
      body: itemBodySchema,
    }),
    (req, res) => {
      res.status(200).json({
        success: true,
        data: {
          id: req.params.id,
          query: req.query,
          body: req.body,
        },
      });
    }
  );

  app.get("/search", validateQuery(paginationQuerySchema), (req, res) => {
    res.status(200).json({
      success: true,
      query: req.query,
    });
  });

  app.get("/records/:id", validateParams(idParamSchema), (req, res) => {
    res.status(200).json({
      success: true,
      id: req.params.id,
    });
  });

  app.post("/echo", validateBody(itemBodySchema), (req, res) => {
    res.status(200).json({
      success: true,
      body: req.body,
    });
  });

  app.use(errorHandler);
  return app;
}

describe("Request Validation Foundation (BE-005)", () => {
  const app = createTestApp();
  const validUuid = "550e8400-e29b-41d4-a716-446655440000";

  it("accepts a valid request with params, query, and body and applies defaults/coercion", async () => {
    const res = await request(app)
      .post(`/items/${validUuid}?page=2`)
      .send({ name: "Sample Item" });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      data: {
        id: validUuid,
        query: { page: 2, limit: 20 },
        body: { name: "Sample Item", count: 1 },
      },
    });
  });

  it("rejects an invalid request body with 400 and standard VALIDATION_ERROR format", async () => {
    const res = await request(app)
      .post(`/items/${validUuid}`)
      .send({ name: "", count: -5 });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(res.body.error.message).toBe("Validation failed");
    expect(Array.isArray(res.body.error.details)).toBe(true);
    expect(res.body.error.details.length).toBeGreaterThan(0);
  });

  it("rejects an invalid query parameter with 400 and standard VALIDATION_ERROR format", async () => {
    const res = await request(app).get("/search?page=0&limit=500");

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(res.body.error.message).toBe("Validation failed");
    expect(Array.isArray(res.body.error.details)).toBe(true);
  });

  it("rejects an invalid route parameter with 400 and standard VALIDATION_ERROR format", async () => {
    const res = await request(app).get("/records/not-a-valid-uuid");

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(res.body.error.message).toBe("Validation failed");
    expect(Array.isArray(res.body.error.details)).toBe(true);
  });
});
