import { createAuthClient } from "better-auth/react";
import { convexClient, crossDomainClient } from "@convex-dev/better-auth/client/plugins";
import { Result, ok, err } from "neverthrow";

const CONVEX_SITE_URL = import.meta.env.VITE_CONVEX_SITE_URL;

export const authClient = createAuthClient({
  baseURL: CONVEX_SITE_URL,
  plugins: [convexClient(), crossDomainClient()],
});

// Re-export for backwards compatibility and direct usage
export const { signIn, signUp, signOut, useSession } = authClient;

// Types for Result-based auth functions
export type AuthUser = {
  id: string;
  email: string;
  name?: string;
};

export type AuthErrorCode =
  | "AUTH_INVALID_CREDENTIALS"
  | "AUTH_EMAIL_IN_USE"
  | "AUTH_REQUIRED"
  | "UNKNOWN";

export type AuthErrorType = {
  code: AuthErrorCode;
  message: string;
};

/**
 * Sign in with email and password, returning a Result.
 * Eliminates the dual error pattern (try/catch + result.error).
 *
 * @example
 * const result = await signInWithEmail(email, password)
 * result.match(
 *   (user) => navigate({ to: "/" }),
 *   (error) => setError(error.message),
 * )
 */
export async function signInWithEmail(
  email: string,
  password: string,
): Promise<Result<AuthUser, AuthErrorType>> {
  try {
    const result = await authClient.signIn.email({ email, password });
    if (result.error) {
      return err({
        code: "AUTH_INVALID_CREDENTIALS",
        message: result.error.message || "Failed to sign in",
      });
    }
    return ok({
      id: result.data?.user?.id ?? "",
      email: result.data?.user?.email ?? "",
      name: result.data?.user?.name,
    });
  } catch (e) {
    return err({
      code: "UNKNOWN",
      message: e instanceof Error ? e.message : "An unexpected error occurred",
    });
  }
}

/**
 * Sign up with email, password, and name, returning a Result.
 * Eliminates the dual error pattern (try/catch + result.error).
 *
 * @example
 * const result = await signUpWithEmail(email, password, name)
 * result.match(
 *   (user) => navigate({ to: "/" }),
 *   (error) => setError(error.message),
 * )
 */
export async function signUpWithEmail(
  email: string,
  password: string,
  name: string,
): Promise<Result<AuthUser, AuthErrorType>> {
  try {
    const result = await authClient.signUp.email({ email, password, name });
    if (result.error) {
      // Detect email-in-use from error message
      const message = result.error.message?.toLowerCase() ?? "";
      const isEmailInUse = message.includes("email") && message.includes("use");
      return err({
        code: isEmailInUse ? "AUTH_EMAIL_IN_USE" : "AUTH_INVALID_CREDENTIALS",
        message: result.error.message || "Failed to create account",
      });
    }
    return ok({
      id: result.data?.user?.id ?? "",
      email: result.data?.user?.email ?? "",
      name: result.data?.user?.name,
    });
  } catch (e) {
    return err({
      code: "UNKNOWN",
      message: e instanceof Error ? e.message : "An unexpected error occurred",
    });
  }
}
