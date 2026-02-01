import { Hono } from "hono";
import { cors } from "hono/cors";
import { zValidator } from "@hono/zod-validator";
import { HonoWithConvex, HttpRouterWithHono } from "convex-helpers/server/hono";
import { ActionCtx } from "./_generated/server";
import { api } from "./_generated/api";
import { createTodoSchema } from "./schemas";
import { createAuth } from "./auth";
import { AppError } from "./schemas/errors";

const app: HonoWithConvex<ActionCtx> = new Hono();

/**
 * Error handler middleware.
 * Maps AppError instances to appropriate HTTP status codes.
 * Falls back to parsing error messages for known patterns.
 */
app.onError((error, c) => {
  // Handle typed AppError instances
  if (error instanceof AppError) {
    return c.json(
      { error: { code: error.code, message: error.message } },
      error.httpStatus as 400 | 401 | 403 | 404 | 409 | 500,
    );
  }

  // Parse known error patterns from Convex errors
  const message = error.message || "Internal server error";

  if (message.includes("Authentication required")) {
    return c.json({ error: { code: "AUTH_REQUIRED", message } }, 401);
  }
  if (message.includes("not found")) {
    return c.json({ error: { code: "NOT_FOUND", message } }, 404);
  }

  // Default to 500 for unknown errors
  return c.json({ error: { code: "INTERNAL_ERROR", message } }, 500);
});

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
