# Convex Guidelines

Reference for designing and working with Convex schemas and backend functions.

> See [root AGENTS.md](../AGENTS.md) for project-wide commands and conventions.

> **IMPORTANT:** If you make changes that affect any information in this file, you MUST update this file to stay in sync.

## Resources

- Schema types: https://docs.convex.dev/database/types
- Validator docs: https://docs.convex.dev/api/modules/values#v

## Validator Builder (v)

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

## Example Schema

```ts
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    name: v.string(),
  }),

  sessions: defineTable({
    userId: v.id("users"),
    sessionId: v.string(),
  }).index("sessionId", ["sessionId"]),

  threads: defineTable({
    uuid: v.string(),
    summary: v.optional(v.string()),
    summarizer: v.optional(v.id("_scheduled_functions")),
  }).index("uuid", ["uuid"]),

  messages: defineTable({
    message: v.string(),
    threadId: v.id("threads"),
    author: v.union(
      v.object({
        role: v.literal("system"),
      }),
      v.object({
        role: v.literal("assistant"),
        context: v.array(v.id("messages")),
        model: v.optional(v.string()),
      }),
      v.object({
        role: v.literal("user"),
        userId: v.id("users"),
      }),
    ),
  }).index("threadId", ["threadId"]),
});
```
