import { HealthCheckResponse } from "../types/api.js";
import { apiClient, createApiClient } from "./api-client.js";

export function fetchHealth(
  baseUrl?: string,
  fetchFn?: typeof fetch
): Promise<HealthCheckResponse> {
  const client =
    baseUrl || fetchFn ? createApiClient({ baseUrl, fetchFn }) : apiClient;
  return client.get<HealthCheckResponse>("/health", { skipAuth: true });
}
