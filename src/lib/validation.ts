/**
 * Result-based validation utilities using neverthrow.
 *
 * Usage with TanStack Form:
 * @example
 * import { toFormValidator, composeValidators, required, email } from "@/lib/validation"
 *
 * <form.AppField
 *   name="email"
 *   validators={{
 *     onBlur: toFormValidator(composeValidators(required("Email"), email)),
 *   }}
 * />
 */

import { Result, ok, err } from "neverthrow";
import { z } from "zod";

export type ValidationError = {
  field: string;
  message: string;
};

/**
 * Convert Zod schema validation to a Result.
 * Useful for validating complex objects.
 *
 * @example
 * const result = validateWithZod(userSchema, formData)
 * result.match(
 *   (user) => saveUser(user),
 *   (errors) => displayErrors(errors),
 * )
 */
export function validateWithZod<T>(
  schema: z.ZodType<T>,
  data: unknown,
): Result<T, ValidationError[]> {
  const result = schema.safeParse(data);
  if (result.success) {
    return ok(result.data);
  }
  // Zod 4 uses .issues instead of .errors
  const errors = result.error.issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
  }));
  return err(errors);
}

/**
 * Compose multiple validators into a single validator.
 * Validators are run in order; first error wins.
 *
 * @example
 * const validateEmail = composeValidators(required("Email"), email, maxLength(255))
 */
export function composeValidators<T>(
  ...validators: Array<(value: T) => Result<T, string>>
): (value: T) => Result<T, string> {
  return (value: T) => {
    for (const validator of validators) {
      const result = validator(value);
      if (result.isErr()) {
        return result;
      }
    }
    return ok(value);
  };
}

/**
 * Require a non-empty string value.
 *
 * @example
 * validators={{ onBlur: toFormValidator(required("Name")) }}
 */
export const required =
  (fieldName: string) =>
  (value: string): Result<string, string> =>
    value.trim().length > 0 ? ok(value) : err(`${fieldName} is required`);

/**
 * Require a minimum string length.
 *
 * @example
 * validators={{ onBlur: toFormValidator(minLength(8)) }}
 */
export const minLength =
  (min: number) =>
  (value: string): Result<string, string> =>
    value.length >= min ? ok(value) : err(`Must be at least ${min} characters`);

/**
 * Require a maximum string length.
 *
 * @example
 * validators={{ onBlur: toFormValidator(maxLength(255)) }}
 */
export const maxLength =
  (max: number) =>
  (value: string): Result<string, string> =>
    value.length <= max ? ok(value) : err(`Must be at most ${max} characters`);

/**
 * Validate email format.
 *
 * @example
 * validators={{ onBlur: toFormValidator(email) }}
 */
export const email = (value: string): Result<string, string> =>
  /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value) ? ok(value) : err("Invalid email address");

/**
 * Validate US zip code format (12345 or 12345-6789).
 *
 * @example
 * validators={{ onBlur: toFormValidator(zipCode) }}
 */
export const zipCode = (value: string): Result<string, string> =>
  /^\d{5}(-\d{4})?$/.test(value) ? ok(value) : err("Invalid zip code format");

/**
 * Validate phone number format.
 *
 * @example
 * validators={{ onBlur: toFormValidator(phone) }}
 */
export const phone = (value: string): Result<string, string> =>
  /^[\d\s\-+()]+$/.test(value) && value.replace(/\D/g, "").length >= 10
    ? ok(value)
    : err("Invalid phone number");

/**
 * Validate URL format.
 *
 * @example
 * validators={{ onBlur: toFormValidator(url) }}
 */
export const url = (value: string): Result<string, string> => {
  try {
    new URL(value);
    return ok(value);
  } catch {
    return err("Invalid URL");
  }
};

/**
 * Validate with a custom regex pattern.
 *
 * @example
 * const alphanumeric = pattern(/^[a-z0-9]+$/i, "Must be alphanumeric")
 * validators={{ onBlur: toFormValidator(alphanumeric) }}
 */
export const pattern =
  (regex: RegExp, message: string) =>
  (value: string): Result<string, string> =>
    regex.test(value) ? ok(value) : err(message);

/**
 * Convert a Result-based validator to a TanStack Form validator.
 * Returns undefined on success, error message on failure.
 *
 * @example
 * import { toFormValidator, required } from "@/lib/validation"
 *
 * validators={{
 *   onBlur: toFormValidator(required("Email")),
 * }}
 */
export function toFormValidator<T>(
  validator: (value: T) => Result<T, string>,
): (opts: { value: T }) => string | undefined {
  return ({ value }) => {
    const result = validator(value);
    return result.match(
      () => undefined,
      (error) => error,
    );
  };
}
