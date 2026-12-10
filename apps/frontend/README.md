# Frontend API Client Foundation (FE-003)

## Configuration
Set `NEXT_PUBLIC_API_URL` in your environment (see `.env.example`):

- `NEXT_PUBLIC_API_URL=http://localhost:4000`

## Usage Pattern
- Use `apiClient` or `createApiClient({ getToken })` from `src/lib/api-client.ts` for typed requests.
- Use `fetchHealth()` from `src/lib/health.ts` to verify connectivity against `GET /health`.
- Handle `ApiClientError` (`err.status`, `err.code`, `err.details`) consistently across callers.
