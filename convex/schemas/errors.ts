/**
 * Type-safe error handling for the application.
 *
 * Usage:
 * - Convex functions: throw AppError instances (framework requires thrown errors)
 * - Client-side: use neverthrow Results for auth flows and form validation
 * - HTTP endpoints: catch AppError and map to HTTP status codes
 */

// Error codes used throughout the application
export type ErrorCode =
  | "AUTH_REQUIRED"
  | "AUTH_INVALID_CREDENTIALS"
  | "AUTH_EMAIL_IN_USE"
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "FORBIDDEN"
  | "INTERNAL_ERROR";

/**
 * Application error class with typed error codes.
 * Extends Error for compatibility with Convex's error handling.
 */
export class AppError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message: string,
    public readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "AppError";
  }

  /**
   * Convert to JSON for API responses.
   */
  toJSON() {
    return {
      code: this.code,
      message: this.message,
      details: this.details,
    };
  }

  /**
   * Map error code to HTTP status code.
   */
  get httpStatus(): number {
    switch (this.code) {
      case "AUTH_REQUIRED":
      case "AUTH_INVALID_CREDENTIALS":
        return 401;
      case "AUTH_EMAIL_IN_USE":
        return 409;
      case "NOT_FOUND":
        return 404;
      case "VALIDATION_ERROR":
        return 400;
      case "FORBIDDEN":
        return 403;
      default:
        return 500;
    }
  }
}

/**
 * Authentication error factories.
 */
export const AuthError = {
  required: () => new AppError("AUTH_REQUIRED", "Authentication required"),
  invalidCredentials: () => new AppError("AUTH_INVALID_CREDENTIALS", "Invalid email or password"),
  emailInUse: () => new AppError("AUTH_EMAIL_IN_USE", "Email is already in use"),
};

/**
 * Not found error factory.
 * @param entity - The entity type that was not found (e.g., "Todo", "User")
 */
export const NotFoundError = (entity: string) => new AppError("NOT_FOUND", `${entity} not found`);

/**
 * Validation error factory.
 * @param message - Error message
 * @param details - Optional field-level error details
 */
export const ValidationError = (message: string, details?: Record<string, string>) =>
  new AppError("VALIDATION_ERROR", message, details);

/**
 * Forbidden error factory.
 * @param message - Optional custom message
 */
export const ForbiddenError = (message = "Access denied") => new AppError("FORBIDDEN", message);

/**
 * Internal error factory.
 * @param message - Optional custom message
 */
export const InternalError = (message = "An unexpected error occurred") =>
  new AppError("INTERNAL_ERROR", message);
