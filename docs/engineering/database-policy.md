# Database Policy & Prisma Schema Conventions

## 1. Database
PostgreSQL is the system of record for application data, with Prisma as the ORM and database access layer (`apps/backend/prisma/schema.prisma`).

## 2. Schema Ownership
The Prisma schema is shared project infrastructure. Changes affecting database structure must be reviewed before merging into `dev` or `main`.

## 3. Migrations
Database schema changes must use Prisma migrations. Do not manually modify the database schema in a way that is not represented by a migration.

## 4. Development Database
Developers should use the project's Docker-based PostgreSQL 18 environment (`docker-compose.yml`) for consistent local development.

## 5. Data Integrity
Enforce integrity at the database level via unique constraints (`@unique`, `@@unique`), foreign keys (`@relation`), required non-nullable fields by default, and appropriate indexes (`@@index`).

## 6. Money
Never use JavaScript floating-point arithmetic or SQL `FLOAT` / `DOUBLE PRECISION` for financial calculations. Use Prisma `Decimal` (`@db.Decimal(14, 2)` for monetary amounts and `@db.Decimal(8, 4)` for rates) to preserve exact precision.

## 7. Payroll Data
Finalized payroll records are immutable. Adjustments or corrections must use explicit adjustment/correction records rather than mutating finalized payroll results.

## 8. Sensitive Data
Do not store raw secrets or credentials in the database unless explicitly required and properly protected. Avoid logging sensitive employee information unnecessarily.

## 9. Database Changes
Before modifying the schema, evaluate existing relations, existing data, migration safety, indexes, constraints, and dependent modules.

## 10. Production
Production schema changes require review and testing before deployment. Never run destructive operations against production without explicit authorization and a recovery plan.

---

## 11. Prisma Schema Conventions (`DB-002`)

### 11.1 Naming Conventions
- **Models:** Singular `PascalCase` in Prisma (e.g., `Organization`, `PayPeriod`), mapped to plural `snake_case` tables via `@@map("organizations")`, `@@map("pay_periods")`.
- **Fields:** `camelCase` in Prisma (e.g., `createdAt`, `organizationId`), mapped to `snake_case` columns via `@map("created_at")`, `@map("organization_id")`.
- **Enums:** `PascalCase` names (e.g., `EmploymentStatus`) with `UPPER_SNAKE_CASE` values, mapped to `snake_case` PostgreSQL enum types via `@@map("employment_status")`.

### 11.2 ID Strategy
- Use UUID primary keys (`id String @id @default(uuid()) @db.Uuid`) for domain entities rather than auto-incrementing integers.

### 11.3 Created & Updated Timestamp Conventions
- Standard mutable models include `createdAt DateTime @default(now()) @map("created_at") @db.Timestamptz(6)` and `updatedAt DateTime @updatedAt @map("updated_at") @db.Timestamptz(6)`. Append-only or immutable records may omit `updatedAt`.

### 11.4 Relationship Conventions
- Declare explicit scalar foreign keys in `camelCase` mapped to `<entity>_id` in `snake_case`, paired with the relation field and explicit `onDelete` behavior (`Restrict` by default for financial/core records; `Cascade` only for tightly coupled dependent records).

### 11.5 Index Conventions
- Add `@@index([foreignKeyField])` on every foreign key column and composite indexes (tenant key first, e.g., `@@index([organizationId, status])`) for common query filters.

### 11.6 Unique Constraint Conventions
- Use `@unique` for globally unique natural keys (e.g., `email`, `slug`) and composite `@@unique([organizationId, <code>])` for tenant-scoped uniqueness.

### 11.7 Required vs. Optional Field Conventions
- Fields are required (non-nullable) by default; use `?` only when `NULL` has a clear domain meaning, and prefer explicit defaults over nullable booleans.

### 11.8 Decimal & Money Handling Guidance
- Use `Decimal @db.Decimal(14, 2)` for currency/monetary fields and `Decimal @db.Decimal(8, 4)` for rates/percentages, paired with ISO 4217 currency codes (`@default("KES") @db.VarChar(3)`). Never use `Float`.

### 11.9 Migration Conventions
- Create named migrations via `pnpm --filter @payroll/api db:migrate:dev --name <snake_case_name>`, never edit already-applied migrations, follow phased schema migrations (`docs/adr/0008-phased-schema-migrations.md`), and run `prisma validate` + `prisma generate` before opening a PR.
