# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

| Command         | Purpose                                               |
| --------------- | ----------------------------------------------------- |
| `bun check`     | **Run before committing** - format + lint + typecheck |
| `bun dev`       | Start dev server (app + Convex backend)               |
| `bun test`      | Run tests (Vitest)                                    |
| `bun typecheck` | TypeScript type checking only                         |

Always use `bun` (not npm/yarn/pnpm).

## Architecture

Full-stack TypeScript application:

- **Frontend**: React 19 + TanStack Router (file-based routing in `src/routes/`)
- **Backend**: Convex (real-time backend-as-a-service) with Hono HTTP endpoints
- **Auth**: Better Auth via `@convex-dev/better-auth`
- **Data**: TanStack Query integrated with Convex via `@convex-dev/react-query`
- **Validation**: Zod 4 (shared schemas across frontend/backend in `convex/schemas/`)
- **Styling**: Tailwind CSS v4

## Code Style

Configured via Oxfmt: **Tabs**, **double quotes**, **no semicolons**, **trailing commas**

## Key Patterns

**Queries** - Use TanStack Query with Convex:

```typescript
const { data } = useQuery(convexQuery(api.todos.list, {}));
```

**Mutations** - Use Convex mutation hook:

```typescript
const addTodo = useConvexMutation(api.todos.add);
```

**Auth in components**:

```typescript
<Authenticated>Protected content</Authenticated>
<Unauthenticated>Please sign in</Unauthenticated>
```

## Auto-Generated Files (Do Not Edit)

- `src/routeTree.gen.ts` - TanStack Router
- `convex/_generated/*` - Convex types

## Extended Documentation

See [AGENTS.md](./AGENTS.md) and [convex/AGENTS.md](./convex/AGENTS.md) for detailed patterns, auth guards, and Convex schema design.
