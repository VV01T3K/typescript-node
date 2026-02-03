# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

| Command         | Purpose                                               |
| --------------- | ----------------------------------------------------- |
| `bun dev`       | Start dev server (app + Convex backend via Turborepo) |
| `bun check`     | **Run before committing** - format + lint + typecheck |
| `bun test`      | Run tests (Vitest)                                    |
| `bun typecheck` | TypeScript type checking via Turborepo                |
| `bun build`     | Build all packages                                    |

Always use `bun` (not npm/yarn/pnpm).

## Monorepo Structure

This is a Turborepo monorepo with the following structure:

```
/
├── apps/
│   └── web/                    # React app (TanStack Router + Vite)
├── packages/
│   ├── backend/                # Convex backend + schemas
│   ├── ui/                     # Shared React components
│   └── typescript-config/      # Shared TypeScript configs
├── turbo.json                  # Turborepo task configuration
└── package.json                # Workspace root
```

## Architecture

Full-stack TypeScript monorepo:

- **Frontend** (`apps/web`): React 19 + TanStack Router (file-based routing)
- **Backend** (`packages/backend`): Convex (real-time backend-as-a-service) with Hono HTTP endpoints
- **Shared UI** (`packages/ui`): Shared React components (for shadcn/ui)
- **Auth**: Better Auth via `@convex-dev/better-auth`
- **Data**: TanStack Query integrated with Convex via `@convex-dev/react-query`
- **Validation**: Zod 4 (shared schemas in `packages/backend/convex/schemas/`)
- **Styling**: Tailwind CSS v4

## Code Style

Configured via Oxfmt: **Tabs**, **double quotes**, **no semicolons**, **trailing commas**

## Key Patterns

**Import from backend package:**

```typescript
import { api } from "@repo/backend/convex/_generated/api";
import { todoSchema } from "@repo/backend/schemas";
```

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

- `apps/web/src/routeTree.gen.ts` - TanStack Router
- `packages/backend/convex/_generated/*` - Convex types

## Extended Documentation

See [AGENTS.md](./AGENTS.md) and [packages/backend/convex/AGENTS.md](./packages/backend/convex/AGENTS.md) for detailed patterns, auth guards, and Convex schema design.
