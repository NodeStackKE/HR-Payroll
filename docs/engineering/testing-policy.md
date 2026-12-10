# Backend Testing Policy (TEST-001)

## 1. Test Runner & Scripts
`@payroll/api` uses Vitest with Supertest for HTTP endpoint testing.
- Run once (exits non-zero on failure): `pnpm --filter @payroll/api test`
- Watch mode: `pnpm --filter @payroll/api test:watch`

## 2. Directory Structure
- `apps/backend/vitest.config.ts` — Vitest configuration and test file discovery.
- `apps/backend/tests/setup.ts` — Default test environment setup and lifecycle hooks.
- `apps/backend/tests/helpers/` — Shared test utilities (`createApiTestApp`, `apiRequest`).
- `apps/backend/tests/*.test.ts` — API and testing infrastructure specs.
- `apps/backend/src/__tests__/*.test.ts` — Unit and middleware/config tests.

## 3. Writing New Tests
- Build test Express apps via `createApiTestApp` and `apiRequest` from `apps/backend/tests/helpers/api-test-client.ts` so `notFoundHandler` and `errorHandler` are wired consistently.
- Keep test cases isolated without external network calls unless explicitly mocked or guarded.
