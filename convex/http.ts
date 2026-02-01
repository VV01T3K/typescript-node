import { Hono } from "hono";
import { cors } from "hono/cors";
import { zValidator } from "@hono/zod-validator";
import { HonoWithConvex, HttpRouterWithHono } from "convex-helpers/server/hono";
import { ActionCtx } from "./_generated/server";
import { api } from "./_generated/api";
import { createTodoSchema } from "./schemas";
import { createAuth } from "./auth";

const app: HonoWithConvex<ActionCtx> = new Hono();

// CORS configuration for Better Auth routes
app.use(
  "/api/auth/*",
  cors({
    origin: process.env.SITE_URL!,
    allowHeaders: ["Content-Type", "Authorization", "Better-Auth-Cookie"],
    allowMethods: ["GET", "POST", "OPTIONS"],
    exposeHeaders: ["Content-Length", "Set-Better-Auth-Cookie"],
    maxAge: 600,
    credentials: true,
  }),
);

// Better Auth handler - must come after CORS middleware
app.on(["POST", "GET"], "/api/auth/*", async (c) => {
  const auth = createAuth(c.env);
  return auth.handler(c.req.raw);
});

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
