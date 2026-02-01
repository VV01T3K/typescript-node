# Convex Guidelines

Reference for designing and working with Convex schemas and backend functions.

> See [root AGENTS.md](../AGENTS.md) for project-wide commands and conventions.

> **IMPORTANT:** If you make changes that affect any information in this file, you MUST update this file to stay in sync.

## Resources

- Schema types: https://docs.convex.dev/database/types
- Validator docs: https://docs.convex.dev/api/modules/values#v
- Hono + Convex: https://stack.convex.dev/hono-with-convex
- Zod validation: https://stack.convex.dev/typescript-zod-function-validation

## Project Structure

```
/convex
  /schemas/index.ts  - Shared Zod schemas (single source of truth)
  /schema.ts         - Database schema using zodToConvex()
  /http.ts           - Hono HTTP router for REST endpoints
  /todos.ts          - Example functions with Zod validation
  /_generated        - Auto-generated types (do not edit)
```

## Zod 4 Integration

This project uses Zod 4 for schema definitions. Schemas are defined once and reused across:

- Convex database schema
- Convex function arguments
- Hono HTTP request validation
- Frontend form validation

### Defining Shared Schemas

```ts
// convex/schemas/index.ts
import { z } from "zod";

export const todoSchema = z.object({
  text: z.string().min(1, "Text is required"),
  completed: z.boolean(),
});

export const createTodoSchema = todoSchema.pick({ text: true });
export const updateTodoSchema = todoSchema.partial();
```

### Using Zod in Database Schema

```ts
// convex/schema.ts
import { defineSchema, defineTable } from "convex/server";
import { zodToConvex } from "convex-helpers/server/zod4";
import { todoSchema } from "./schemas";

export default defineSchema({
  todos: defineTable(zodToConvex(todoSchema)),
});
```

### Using Zod in Functions

Use `zCustomQuery` and `zCustomMutation` from `convex-helpers/server/zod4`:

```ts
// convex/todos.ts
import { zCustomQuery, zCustomMutation, zid } from "convex-helpers/server/zod4";
import { NoOp } from "convex-helpers/server/customFunctions";
import { query, mutation } from "./_generated/server";
import { z } from "zod";

const zQuery = zCustomQuery(query, NoOp);
const zMutation = zCustomMutation(mutation, NoOp);

export const list = zQuery({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("todos").order("desc").collect();
  },
});

export const add = zMutation({
  args: { text: z.string().min(1) },
  handler: async (ctx, { text }) => {
    return await ctx.db.insert("todos", { text, completed: false });
  },
});

// Use zid() for type-safe document IDs
export const toggle = zMutation({
  args: { id: zid("todos") },
  handler: async (ctx, { id }) => {
    const todo = await ctx.db.get(id);
    if (!todo) throw new Error("Todo not found");
    return await ctx.db.patch(id, { completed: !todo.completed });
  },
});
```

## Hono HTTP Endpoints

HTTP endpoints are defined in `convex/http.ts` using Hono with `convex-helpers`.

### Setup

```ts
// convex/http.ts
import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { HonoWithConvex, HttpRouterWithHono } from "convex-helpers/server/hono";
import { ActionCtx } from "./_generated/server";
import { api } from "./_generated/api";
import { createTodoSchema } from "./schemas";

const app: HonoWithConvex<ActionCtx> = new Hono();

// GET endpoint
app.get("/api/todos", async (c) => {
  const todos = await c.env.runQuery(api.todos.list);
  return c.json(todos);
});

// POST endpoint with Zod validation
app.post("/api/todos", zValidator("json", createTodoSchema), async (c) => {
  const { text } = c.req.valid("json");
  const id = await c.env.runMutation(api.todos.add, { text });
  return c.json({ id }, 201);
});

export default new HttpRouterWithHono(app);
```

### Accessing Convex in Hono Routes

Within Hono route handlers, use `c.env` to access Convex:

| Method                | Purpose                    |
| --------------------- | -------------------------- |
| `c.env.runQuery()`    | Execute a Convex query     |
| `c.env.runMutation()` | Execute a Convex mutation  |
| `c.env.runAction()`   | Execute a Convex action    |
| `c.env.auth`          | Access authentication info |
| `c.env.storage`       | Access file storage        |

### HTTP Endpoint URLs

Endpoints are available at: `https://<deployment>.convex.site/<path>`

Example: `https://steady-goat-393.convex.site/api/todos`

## Legacy: Native Convex Validators

For reference, native Convex validators (`v.*`) are still available:

| Name     | Type                                                                         |
| -------- | ---------------------------------------------------------------------------- |
| id       | `<TableName>(tableName: TableName) => VId<GenericId<TableName>, "required">` |
| null     | `() => VNull<null, "required">`                                              |
| number   | `() => VFloat64<number, "required">`                                         |
| float64  | `() => VFloat64<number, "required">`                                         |
| bigint   | `() => VInt64<bigint, "required">`                                           |
| int64    | `() => VInt64<bigint, "required">`                                           |
| boolean  | `() => VBoolean<boolean, "required">`                                        |
| string   | `() => VString<string, "required">`                                          |
| bytes    | `() => VBytes<ArrayBuffer, "required">`                                      |
| literal  | `<T>(literal: T) => VLiteral<T, "required">`                                 |
| array    | `<T>(element: T) => VArray<T["type"][], T, "required">`                      |
| object   | `<T>(fields: T) => VObject<...>`                                             |
| record   | `<Key, Value>(keys: Key, values: Value) => VRecord<...>`                     |
| union    | `<T>(...members: T) => VUnion<...>`                                          |
| any      | `() => VAny<any, "required", string>`                                        |
| optional | `<T>(value: T) => VOptional<T>`                                              |

## System Fields

Every Convex document automatically has:

- `_id` - Document ID
- `_creationTime` - Creation timestamp (ms since Unix epoch)

These do not need explicit indices.
