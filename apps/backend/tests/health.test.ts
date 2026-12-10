import { describe, expect, it } from "vitest";
import { apiRequest, createApiTestApp } from "./helpers/api-test-client.js";

describe("Backend Testing Infrastructure — Health & Not-Found (TEST-001)", () => {
  const app = createApiTestApp();

  it("returns 200 and service status from /health", async () => {
    const res = await apiRequest(app).get("/health");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      service: "@payroll/api",
      status: "ok",
    });
  });

  it("returns 404 with standard NOT_FOUND error structure for unknown routes", async () => {
    const res = await apiRequest(app).get("/does-not-exist");

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("NOT_FOUND");
    expect(typeof res.body.error.message).toBe("string");
  });
});
