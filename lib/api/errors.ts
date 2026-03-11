export class ApiError extends Error {
  constructor(
    public readonly code: string,
    public readonly status: number,
    message: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export class ValidationApiError extends ApiError {
  constructor(message = "Validation failed", details?: unknown) {
    super("VALIDATION_ERROR", 400, message, details);
    this.name = "ValidationApiError";
  }
}

export class NotFoundApiError extends ApiError {
  constructor(message = "Resource not found", details?: unknown) {
    super("NOT_FOUND", 404, message, details);
    this.name = "NotFoundApiError";
  }
}

export class UnauthorizedApiError extends ApiError {
  constructor(message = "Unauthorized", details?: unknown) {
    super("UNAUTHORIZED", 401, message, details);
    this.name = "UnauthorizedApiError";
  }
}

export class ServerApiError extends ApiError {
  constructor(message = "Unexpected server error", details?: unknown) {
    super("INTERNAL_SERVER_ERROR", 500, message, details);
    this.name = "ServerApiError";
  }
}
