# Streamline Convex + TanStack configuration to match docs

## Goal

Align the provider wiring, router setup, and mutation usage with the patterns shown in the official Convex docs (local copies in `docs/3d-party/`). Three concrete deviations exist today; all three get fixed.

---

## What changes and why

### 1. Provider placement: `__root.tsx` component → router `Wrap` prop

**Docs pattern** (quickstart `router.tsx`): The `ConvexProvider` lives in the router's `Wrap` prop, not in the root route component. This keeps provider setup colocated with client setup in `router.tsx` and removes the need to pull `convexQueryClient` out of route context.

**Files affected:**

- `apps/web/src/router.tsx` — add `Wrap` with `ConvexBetterAuthProvider` (our Better Auth equivalent of `ConvexProvider`)
- `apps/web/src/routes/__root.tsx` — strip `ConvexProvider` wrapper, `useRouteContext`, and `convexQueryClient` from context type
- `apps/web/src/integrations/convex/provider.tsx` — **delete**, no longer used

### 2. SSR query integration: `setupRouterSsrQueryIntegration` → `routerWithQueryClient`

**Docs pattern** (quickstart): Uses `routerWithQueryClient` from `@tanstack/react-router-with-query` to wrap the router. This is the single call that handles SSR dehydration, replacing the separate `setupRouterSsrQueryIntegration` + manual context spread.

**Files affected:**

- `apps/web/package.json` — add `@tanstack/react-router-with-query` (same version as other TanStack packages: `^1.157.18`), remove `@tanstack/react-router-ssr-query`
- `apps/web/src/router.tsx` — swap import and wrapping style
- `apps/web/src/integrations/tanstack-query/root-provider.tsx` — remove the dead `Provider` export (unused since SSR integration is handled by `routerWithQueryClient`). `getContext()` stays as a factory (SSR correctness) but only `queryClient` is exposed in router context; `convexQueryClient` stays local for the `Wrap` closure.

### 3. Mutations: bare `useConvexMutation` → `useMutation({ mutationFn: useConvexMutation(...) })`

**Docs pattern** (`tanstack-query.md`): Wrap in `useMutation` to get `isPending`, `onSuccess`, etc.

**File affected:**

- `apps/web/src/routes/demo/convex-tanstack.tsx` — switch all three mutations to the docs pattern. Use `onSuccess` on add to clear the input (idiomatic). Remove the now-unnecessary `useCallback` wrappers for toggle/remove and call `mutate` directly in JSX. Use `isPending` from the add mutation to disable the button.

### 4. Save the quickstart doc locally

The `tanstack-start.md` doc references a quickstart page. That quickstart contains the canonical `router.tsx` pattern we're aligning to. Save it to `docs/3d-party/convex/tanstack-start-quickstart.md` so future reference stays local.

---

## Exact file changes

### `docs/3d-party/convex/tanstack-start-quickstart.md` — NEW

Save the fetched quickstart content (router.tsx with `Wrap` + `routerWithQueryClient`, \_\_root.tsx, index.tsx with `useSuspenseQuery`).

### `apps/web/package.json`

```diff
- "@tanstack/react-router-ssr-query": "^1.157.18",
+ "@tanstack/react-router-with-query": "^1.157.18",
```

### `apps/web/src/integrations/tanstack-query/root-provider.tsx`

- Remove `QueryClientProvider` import and the entire `Provider` export (lines 28–36)
- Keep `getContext()` exactly as-is (returns `{ queryClient, convexQueryClient }`)

### `apps/web/src/router.tsx`

Replace contents. Key structure:

```tsx
import { createRouter } from "@tanstack/react-router"
import { routerWithQueryClient } from "@tanstack/react-router-with-query"
import { ConvexBetterAuthProvider } from "@convex-dev/better-auth/react"
import { authClient } from "./lib/auth-client"
import * as TanstackQuery from "./integrations/tanstack-query/root-provider"
import { routeTree } from "./routeTree.gen"

export const getRouter = () => {
  const { queryClient, convexQueryClient } = TanstackQuery.getContext()

  return routerWithQueryClient(
    createRouter({
      routeTree,
      defaultPreload: "intent",
      context: { queryClient },
      Wrap: ({ children }) => (
        <ConvexBetterAuthProvider client={convexQueryClient.convexClient} authClient={authClient}>
          {children}
        </ConvexBetterAuthProvider>
      ),
    }),
    queryClient,
  )
}
```

### `apps/web/src/routes/__root.tsx`

- Context type: only `queryClient: QueryClient` (remove `convexQueryClient`)
- Remove imports: `ConvexQueryClient` type, `useRouteContext`, the `ConvexProvider` default import from `integrations/convex/provider`
- `RootComponent`: remove `useRouteContext` call, remove `<ConvexProvider>` wrapper — render `<Header />`, `<Outlet />`, `<TanStackDevtools>` directly

### `apps/web/src/integrations/convex/provider.tsx` — DELETE

### `apps/web/src/routes/demo/convex-tanstack.tsx`

- Add `useMutation` to the `@tanstack/react-query` import
- Replace the three bare `useConvexMutation` calls with `useMutation({ mutationFn: useConvexMutation(...) })`, destructuring `mutate` (renamed per mutation) and `isPending` where useful
- `addTodo`: add `onSuccess: () => setNewTodo("")`, destructure `isPending: isAdding`
- `handleAddTodo`: remove `async`/`await`, just call `addTodo({ text })` — keep the trim guard
- Remove `handleToggleTodo` and `handleRemoveTodo` — call `toggleTodo` / `removeTodo` directly in onClick
- Remove `useCallback` import (no longer used)
- Wire `isAdding` into button `disabled` (OR with existing `!newTodo.trim()`)

---

## Verification

1. `bun install` — resolves the package swap
2. `bun check` — format + lint + typecheck must pass
3. `bun build` — must succeed
4. Visual: `/demo/convex-tanstack` still renders todos, add/toggle/remove work, add button disabled while mutation is in flight
