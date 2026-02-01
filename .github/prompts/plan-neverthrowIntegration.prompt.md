# Plan: Integrate neverthrow for Type-Safe Error Handling

This plan introduces neverthrow for functional error handling where it provides the most value: authentication flows with dual error patterns, backend functions with untyped throws, and complex form validation. The integration will be incremental, starting with high-impact areas while preserving existing patterns that work well (TanStack Query, Zod schemas).

## Steps

1. **Install neverthrow and create error types** — Add `neverthrow` package, create [convex/schemas/errors.ts](convex/schemas/errors.ts) with typed error variants (`AuthError`, `NotFoundError`, `ValidationError`), and shared error utilities.

2. **Refactor auth client wrapper** — Wrap Better Auth calls in [src/lib/auth-client.ts](src/lib/auth-client.ts) to return `Result<User, AuthError>` instead of mixing result.error checks with try/catch, eliminating dual error pattern.

3. **Update auth routes to use Results** — Modify [src/routes/auth/login.tsx](src/routes/auth/login.tsx) and [src/routes/auth/signup.tsx](src/routes/auth/signup.tsx) to use `.match()` for error handling, removing try/catch blocks and manual error state management.

4. **Refactor Convex backend functions** — Convert [convex/todos.ts](convex/todos.ts) and auth guards in [convex/auth.ts](convex/auth.ts) to return `Result<T, E>` instead of throwing, enabling typed error handling and eliminating null confusion.

5. **Add error handling to HTTP endpoints** — Update [convex/http.ts](convex/http.ts) to pattern-match on Result error types and map them to appropriate HTTP status codes (401 for AuthError, 404 for NotFoundError, etc.).

6. **Wrap form validators with Results** — Refactor inline validators in [src/routes/demo/form.address.tsx](src/routes/demo/form.address.tsx) to return explicit `Result<void, ValidationError>` instead of `undefined | string`, enabling validator composition.

## Further Considerations

1. **Mutation error handling:** Should mutations return Results directly, or wrap them in a custom hook that handles common patterns? Option A: Direct Results for flexibility / Option B: Custom hook for consistency.

2. **TanStack Query integration:** Keep current error state or wrap queries to return Results? Recommend keeping current pattern since it works well — just add typed error classes that TanStack Query can catch.

3. **Migration strategy:** Incremental file-by-file or complete area-by-area? Recommend area-by-area (auth first, then backend, then forms) to avoid mixed patterns within features.
