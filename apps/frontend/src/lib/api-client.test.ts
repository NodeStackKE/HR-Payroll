import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiClientError } from "../types/api.js";
import { createApiClient } from "./api-client.js";
import { fetchHealth } from "./health.js";

describe("Frontend API Client Foundation (FE-003)", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("successfully calls GET /health and returns health payload", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://localhost:4000/");

    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          service: "@payroll/api",
          status: "ok",
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }
      )
    );

    const result = await fetchHealth(undefined, mockFetch);

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:4000/health",
      expect.objectContaining({
        method: "GET",
      })
    );
    expect(result).toEqual({
      success: true,
      service: "@payroll/api",
      status: "ok",
    });
  });

  it("throws a normalized ApiClientError when the API returns an error response", async () => {
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Validation failed",
            details: [{ field: "id", message: "Invalid UUID" }],
          },
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      )
    );

    const client = createApiClient({
      baseUrl: "http://localhost:4000",
      getToken: () => "sample-token",
      fetchFn: mockFetch,
    });

    await expect(client.get("/items/bad-id")).rejects.toMatchObject({
      name: "ApiClientError",
      status: 400,
      code: "VALIDATION_ERROR",
      message: "Validation failed",
    });

    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:4000/items/bad-id",
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer sample-token",
        }),
      })
    );
  });

  it("throws ApiClientError with INVALID_API_CONFIG when API URL is missing or invalid", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    const missingUrlClient = createApiClient({ fetchFn: vi.fn<typeof fetch>() });

    await expect(missingUrlClient.get("/health")).rejects.toBeInstanceOf(
      ApiClientError
    );
    await expect(missingUrlClient.get("/health")).rejects.toMatchObject({
      code: "INVALID_API_CONFIG",
    });

    const invalidUrlClient = createApiClient({
      baseUrl: "not-a-valid-url",
      fetchFn: vi.fn<typeof fetch>(),
    });

    await expect(invalidUrlClient.get("/health")).rejects.toMatchObject({
      code: "INVALID_API_CONFIG",
    });
  });
});
