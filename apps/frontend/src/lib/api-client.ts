import {
  ApiClientConfig,
  ApiClientError,
  ApiErrorResponse,
  ApiRequestOptions,
} from "../types/api.js";

function readEnvApiUrl(): string | undefined {
  const processEnv =
    typeof globalThis !== "undefined" && "process" in globalThis
      ? (globalThis as { process?: { env?: Record<string, string | undefined> } })
          .process?.env
      : undefined;

  return processEnv?.NEXT_PUBLIC_API_URL ?? processEnv?.VITE_API_URL;
}

export function resolveApiBaseUrl(configuredBaseUrl?: string): string {
  const rawUrl = (configuredBaseUrl ?? readEnvApiUrl() ?? "").trim();

  if (!rawUrl) {
    throw new ApiClientError(
      "API base URL is not configured. Set NEXT_PUBLIC_API_URL in the environment.",
      {
        status: 0,
        code: "INVALID_API_CONFIG",
      }
    );
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    throw new ApiClientError(
      `Invalid API base URL configured: "${rawUrl}"`,
      {
        status: 0,
        code: "INVALID_API_CONFIG",
      }
    );
  }

  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    throw new ApiClientError(
      `Unsupported API base URL protocol "${parsedUrl.protocol}". Expected http: or https:.`,
      {
        status: 0,
        code: "INVALID_API_CONFIG",
      }
    );
  }

  return parsedUrl.toString().replace(/\/+$/, "");
}

function buildRequestUrl(baseUrl: string, path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${baseUrl}${normalizedPath}`;
}

async function parseResponseBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

export function createApiClient(config: ApiClientConfig = {}) {
  const fetchImpl = config.fetchFn ?? fetch;

  async function request<TResponse>(
    path: string,
    options: ApiRequestOptions = {}
  ): Promise<TResponse> {
    const baseUrl = resolveApiBaseUrl(config.baseUrl);
    const url = buildRequestUrl(baseUrl, path);

    const headers: Record<string, string> = {
      Accept: "application/json",
      ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(options.headers ?? {}),
    };

    if (!options.skipAuth) {
      const token =
        options.token !== undefined
          ? options.token
          : config.getToken
            ? await config.getToken()
            : undefined;

      if (token && !headers.Authorization) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    let response: Response;
    try {
      response = await fetchImpl(url, {
        ...options,
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      });
    } catch (error) {
      throw new ApiClientError(
        error instanceof Error ? error.message : "Network request failed",
        {
          status: 0,
          code: "NETWORK_ERROR",
        }
      );
    }

    const payload = await parseResponseBody(response);

    if (!response.ok) {
      const errorPayload =
        typeof payload === "object" && payload !== null
          ? (payload as Partial<ApiErrorResponse>)
          : undefined;

      throw new ApiClientError(
        errorPayload?.error?.message ??
          `API request failed with status ${response.status}`,
        {
          status: response.status,
          code: errorPayload?.error?.code ?? "HTTP_ERROR",
          details: errorPayload?.error?.details,
        }
      );
    }

    return payload as TResponse;
  }

  return {
    request,
    get: <TResponse>(path: string, options?: Omit<ApiRequestOptions, "method" | "body">) =>
      request<TResponse>(path, { ...options, method: "GET" }),
    post: <TResponse>(
      path: string,
      body?: unknown,
      options?: Omit<ApiRequestOptions, "method" | "body">
    ) => request<TResponse>(path, { ...options, method: "POST", body }),
    put: <TResponse>(
      path: string,
      body?: unknown,
      options?: Omit<ApiRequestOptions, "method" | "body">
    ) => request<TResponse>(path, { ...options, method: "PUT", body }),
    patch: <TResponse>(
      path: string,
      body?: unknown,
      options?: Omit<ApiRequestOptions, "method" | "body">
    ) => request<TResponse>(path, { ...options, method: "PATCH", body }),
    delete: <TResponse>(
      path: string,
      options?: Omit<ApiRequestOptions, "method" | "body">
    ) => request<TResponse>(path, { ...options, method: "DELETE" }),
  };
}

export const apiClient = createApiClient();
