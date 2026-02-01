import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { HonoWithConvex, HttpRouterWithHono } from "convex-helpers/server/hono";
import { ActionCtx } from "./_generated/server";
import { api } from "./_generated/api";
import { createTodoSchema } from "./schemas";

const app: HonoWithConvex<ActionCtx> = new Hono();

// GET /api/todos
app.get("/api/todos", async (c) => {
  const todos = await c.env.runQuery(api.todos.list);
  return c.json(todos);
});

// POST /api/todos - with Zod validation
app.post("/api/todos", zValidator("json", createTodoSchema), async (c) => {
  const { text } = c.req.valid("json");
  const id = await c.env.runMutation(api.todos.add, { text });
  return c.json({ id }, 201);
});

export default new HttpRouterWithHono(app);
