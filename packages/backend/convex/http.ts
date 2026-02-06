import { zValidator } from "@hono/zod-validator"
import { HonoWithConvex, HttpRouterWithHono } from "convex-helpers/server/hono"
import { Hono } from "hono"

import { api } from "./_generated/api"
import { ActionCtx } from "./_generated/server"
import { createTodoSchema } from "./schemas"
import { AppError } from "./schemas/errors"

const app: HonoWithConvex<ActionCtx> = new Hono()

/**
 * Error handler middleware.
 * Maps AppError instances to appropriate HTTP status codes.
 * Falls back to parsing error messages for known patterns.
 */
app.onError((error, c) => {
	// Handle typed AppError instances
	if (error instanceof AppError) {
		return c.json({ error: { code: error.code, message: error.message } }, error.httpStatus)
	}

	// Parse known error patterns from Convex errors
	const message = error.message || "Internal server error"

	if (message.includes("not found")) {
		return c.json({ error: { code: "NOT_FOUND", message } }, 404)
	}

	// Default to 500 for unknown errors
	return c.json({ error: { code: "INTERNAL_ERROR", message } }, 500)
})

// GET /api/todos
app.get("/api/todos", async (c) => {
	const todos = await c.env.runQuery(api.todos.list)
	return c.json(todos)
})

// POST /api/todos - with Zod validation
app.post("/api/todos", zValidator("json", createTodoSchema), async (c) => {
	const { text } = c.req.valid("json")
	const id = await c.env.runMutation(api.todos.add, { text })
	return c.json({ id }, 201)
})

export default new HttpRouterWithHono(app)
