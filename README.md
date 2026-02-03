# TanStack Turborepo Monorepo

A modern full-stack TypeScript monorepo with React 19, TanStack Router, Convex backend, and Turborepo for build optimization.

## 📦 Monorepo Structure

```
/
├── apps/
│   └── web/              # Main React frontend (TanStack Router + React 19)
├── convex/               # Shared Convex backend
├── packages/             # Future shared packages
└── turbo.json            # Turborepo pipeline config
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ or Bun 1.3+
- Bun package manager (recommended)

### Installation

```bash
# Install dependencies
bun install

# Set up Convex environment variables
# Run `bunx convex init` or set VITE_CONVEX_URL and CONVEX_DEPLOYMENT in .env.local
```

### Running Locally

Start both the web app and Convex backend:

```bash
bun dev
```

This runs:
- React dev server on http://localhost:3000
- Convex backend on http://localhost:3210

To run only the web app:
```bash
cd apps/web && bun dev
```

To run only Convex:
```bash
bun dev:convex
```

## 🏗️ Building for Production

```bash
bun build
```

This builds all packages in the monorepo using Turborepo's caching and parallelization.

## 🧪 Testing

```bash
bun test
```

Uses Vitest for unit and component testing.

## ✅ Code Quality

### Format & Lint

```bash
bun check    # Format + Lint + TypeCheck (required before committing)
bun format   # Format only
bun lint     # Lint only
bun typecheck  # TypeCheck only
```

Uses:
- **Oxfmt** for code formatting (tabs, double quotes, no semicolons)
- **Oxlint** for linting with TypeScript support
- **TypeScript/tsgo** for type checking

## 📁 Frontend (`apps/web`)

Built with:
- **React 19** - UI framework
- **TanStack Router** - File-based routing (`apps/web/src/routes/`)
- **TanStack Query** - Data fetching & caching (integrated with Convex)
- **Tailwind CSS v4** - Styling
- **Vite** - Build tool

### Key Patterns

#### Importing from Convex

```typescript
import { api } from "@convex/_generated/api"
import { Id } from "@convex/_generated/dataModel"
```

#### Fetching Data with Convex + TanStack Query

```typescript
import { useQuery } from "@tanstack/react-query"
import { convexQuery } from "@convex-dev/react-query"

function MyComponent() {
  const { data: todos } = useQuery(convexQuery(api.todos.list, {}))
  return <div>{todos?.length} todos</div>
}
```

#### Using Convex Mutations

```typescript
import { useConvexMutation } from "@convex-dev/react-query"

function AddTodo() {
  const addTodo = useConvexMutation(api.todos.add)

  const handleAdd = async () => {
    await addTodo({ text: "New todo" })
  }

  return <button onClick={handleAdd}>Add</button>
}
```

#### Authentication

```typescript
import { Authenticated, Unauthenticated } from "@convex-dev/react"

export function ProtectedContent() {
  return (
    <>
      <Authenticated>You are signed in</Authenticated>
      <Unauthenticated>Please sign in</Unauthenticated>
    </>
  )
}
```

### Adding Routes

Create a new file in `apps/web/src/routes/`:

```tsx
// apps/web/src/routes/about.tsx
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/about")({
  component: AboutPage,
})

function AboutPage() {
  return <div>About Page</div>
}
```

## 🛠️ Backend (`convex/`)

Real-time backend using Convex.

### Features
- **Authentication** via Better Auth
- **Database** queries and mutations with schema validation
- **HTTP Endpoints** via Hono framework
- **Real-time Sync** with frontend via TanStack Query integration
- **Validation** with Zod schemas

### Project Structure

```
convex/
├── schema.ts          # Database schema
├── todos.ts           # Todo CRUD functions
├── auth.ts            # Auth configuration
├── http.ts            # HTTP endpoints
├── schemas/           # Shared Zod schemas
└── _generated/        # Auto-generated types (do not edit)
```

## 🔄 Turborepo Configuration

Tasks are optimized with caching and parallelization:

```json
{
  "tasks": {
    "build": { "outputs": ["dist/**", ".output/**"] },
    "dev": { "cache": false, "persistent": true },
    "check": {},
    "typecheck": {},
    "test": {}
  }
}
```

Run all tasks:
```bash
turbo build       # Build all packages
turbo dev         # Dev mode (web + convex)
turbo check       # Check all packages
turbo lint        # Lint all packages
turbo typecheck   # TypeCheck all packages
turbo test        # Test all packages
```

Run only web:
```bash
turbo build --filter=@repo/web
```

## 📚 Extended Documentation

See [CLAUDE.md](./CLAUDE.md) for AI assistant instructions and patterns.
See [AGENTS.md](./AGENTS.md) for detailed architecture patterns.
See [convex/AGENTS.md](./convex/AGENTS.md) for Convex-specific patterns.

## 🧩 Adding Packages to the Monorepo

1. Create a new package in `packages/`:
   ```bash
   mkdir packages/my-package
   cd packages/my-package
   # Create package.json with proper name
   ```

2. Reference it from other packages:
   ```bash
   cd apps/web
   bun add @repo/my-package
   ```

## 🗑️ Demo Files

Files prefixed with `demo` can be safely deleted. They are there to demonstrate features.

## 📖 Learning Resources

- [TanStack Router](https://tanstack.com/router)
- [TanStack Query](https://tanstack.com/query)
- [Convex Documentation](https://docs.convex.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Turborepo](https://turbo.build)
