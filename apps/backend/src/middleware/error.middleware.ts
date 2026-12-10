import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { ApiErrorResponse, AppError } from "../utils/app-error.js";

interface HttpSyntaxError extends SyntaxError {
  status?: number;
  type?: string;
}

function isMalformedJsonError(err: unknown): err is HttpSyntaxError {
  return (
    err instanceof SyntaxError &&
    "status" in err &&
    (err as HttpSyntaxError).status === 400 &&
    "body" in err
  );
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void {
  const isProduction = process.env.NODE_ENV === "production";

  if (err instanceof ZodError) {
    const response: ApiErrorResponse = {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Validation failed",
        details: err.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
          code: issue.code,
        })),
      },
    };
    res.status(400).json(response);
    return;
  }

  if (isMalformedJsonError(err)) {
    const response: ApiErrorResponse = {
      success: false,
      error: {
        code: "BAD_REQUEST",
        message: "Malformed JSON request payload",
      },
    };
    res.status(400).json(response);
    return;
  }

  if (err instanceof AppError) {
    const showDetails = !isProduction || err.isOperational;
    const response: ApiErrorResponse = {
      success: false,
      error: {
        code: err.code,
        message:
          isProduction && !err.isOperational
            ? "Internal server error"
            : err.message,
        ...(showDetails && err.details !== undefined
          ? { details: err.details }
          : {}),
        ...(!isProduction && err.stack ? { stack: err.stack } : {}),
      },
    };
    res.status(err.statusCode).json(response);
    return;
  }

  const unexpectedError = err instanceof Error ? err : undefined;
  const response: ApiErrorResponse = {
    success: false,
    error: {
      code: "INTERNAL_ERROR",
      message: isProduction
        ? "Internal server error"
        : unexpectedError?.message || "Internal server error",
      ...(!isProduction && unexpectedError?.stack
        ? { stack: unexpectedError.stack }
        : {}),
    },
  };

  res.status(500).json(response);
}
