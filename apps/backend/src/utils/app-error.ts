export interface ErrorDetail {
  field?: string;
  message: string;
  code?: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: ErrorDetail[] | unknown;
    stack?: string;
  };
}

export interface AppErrorOptions {
  statusCode: number;
  code: string;
  details?: unknown;
  isOperational?: boolean;
}

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;
  public readonly isOperational: boolean;

  constructor(message: string, options: AppErrorOptions) {
    super(message);
    this.name = "AppError";
    this.statusCode = options.statusCode;
    this.code = options.code;
    this.details = options.details;
    this.isOperational = options.isOperational ?? true;

    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message = "Bad request", details?: unknown): AppError {
    return new AppError(message, {
      statusCode: 400,
      code: "BAD_REQUEST",
      details,
    });
  }

  static notFound(message = "Resource not found", details?: unknown): AppError {
    return new AppError(message, {
      statusCode: 404,
      code: "NOT_FOUND",
      details,
    });
  }

  static conflict(message = "Resource conflict", details?: unknown): AppError {
    return new AppError(message, {
      statusCode: 409,
      code: "CONFLICT",
      details,
    });
  }

  static unprocessableEntity(
    message = "Unprocessable entity",
    details?: unknown
  ): AppError {
    return new AppError(message, {
      statusCode: 422,
      code: "UNPROCESSABLE_ENTITY",
      details,
    });
  }

  static internal(message = "Internal server error"): AppError {
    return new AppError(message, {
      statusCode: 500,
      code: "INTERNAL_ERROR",
      isOperational: false,
    });
  }
}
