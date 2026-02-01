/**
 * Utilities for parsing and handling errors from TanStack Query and Convex.
 *
 * Since Convex errors lose their class type when transmitted to the client,
 * these utilities parse error messages to identify error types.
 */

import type { ErrorCode } from "../../convex/schemas/errors";

export type ParsedError = {
  code: ErrorCode | "UNKNOWN";
  message: string;
  isAuth: boolean;
  isNotFound: boolean;
  isValidation: boolean;
};

/**
 * Parse an error from TanStack Query to determine its type.
 * Useful for displaying appropriate UI feedback.
 *
 * @example
 * const { error } = useQuery(convexQuery(api.todos.list, {}))
 * const parsed = parseQueryError(error)
 * if (parsed?.isAuth) {
 *   return <LoginPrompt />
 * }
 */
export function parseQueryError(error: Error | null): ParsedError | null {
  if (!error) return null;

  const message = error.message;

  // Authentication errors
  if (
    message.includes("Authentication required") ||
    message.includes("Invalid credentials") ||
    message.includes("AUTH_REQUIRED")
  ) {
    return {
      code: "AUTH_REQUIRED",
      message,
      isAuth: true,
      isNotFound: false,
      isValidation: false,
    };
  }

  // Not found errors
  if (message.includes("not found") || message.includes("NOT_FOUND")) {
    return {
      code: "NOT_FOUND",
      message,
      isAuth: false,
      isNotFound: true,
      isValidation: false,
    };
  }

  // Validation errors
  if (
    message.includes("validation") ||
    message.includes("VALIDATION_ERROR") ||
    message.includes("is required")
  ) {
    return {
      code: "VALIDATION_ERROR",
      message,
      isAuth: false,
      isNotFound: false,
      isValidation: true,
    };
  }

  // Unknown error type
  return {
    code: "UNKNOWN",
    message,
    isAuth: false,
    isNotFound: false,
    isValidation: false,
  };
}

/**
 * Check if an error is an authentication error.
 *
 * @example
 * if (isAuthError(error)) {
 *   redirect("/auth/login")
 * }
 */
export function isAuthError(error: Error | null): boolean {
  return parseQueryError(error)?.isAuth ?? false;
}

/**
 * Check if an error is a not found error.
 *
 * @example
 * if (isNotFoundError(error)) {
 *   return <NotFoundPage />
 * }
 */
export function isNotFoundError(error: Error | null): boolean {
  return parseQueryError(error)?.isNotFound ?? false;
}

/**
 * Get a user-friendly error message.
 * Falls back to a generic message for unknown errors.
 *
 * @example
 * <div className="error">{getErrorMessage(error)}</div>
 */
export function getErrorMessage(
  error: Error | null,
  fallback = "An unexpected error occurred",
): string {
  if (!error) return fallback;

  const parsed = parseQueryError(error);
  if (!parsed) return fallback;

  // Return friendly messages for known error types
  switch (parsed.code) {
    case "AUTH_REQUIRED":
      return "Please sign in to continue";
    case "NOT_FOUND":
      return "The requested item was not found";
    case "VALIDATION_ERROR":
      return parsed.message;
    default:
      return parsed.message || fallback;
  }
}
