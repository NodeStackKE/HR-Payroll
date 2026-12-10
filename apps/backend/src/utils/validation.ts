import { z, ZodError, ZodSchema, ZodTypeAny } from "zod";
import { ErrorDetail } from "./app-error.js";

export const uuidSchema = z
  .string()
  .trim()
  .uuid("Must be a valid UUID");

export const idParamSchema = z.object({
  id: uuidSchema,
});

export const paginationQuerySchema = z.object({
  page: z.coerce
    .number()
    .int("Page must be an integer")
    .min(1, "Page must be at least 1")
    .default(1),
  limit: z.coerce
    .number()
    .int("Limit must be an integer")
    .min(1, "Limit must be at least 1")
    .max(100, "Limit must be 100 or less")
    .default(20),
});

export function formatZodErrorDetails(error: ZodError): ErrorDetail[] {
  return error.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join(".") : undefined,
    message: issue.message,
    code: issue.code,
  }));
}

export function parseWithSchema<T>(schema: ZodSchema<T>, payload: unknown): T {
  return schema.parse(payload);
}

export type AnyZodSchema = ZodTypeAny;
