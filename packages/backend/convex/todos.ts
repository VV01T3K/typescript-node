import { NoOp } from "convex-helpers/server/customFunctions"
import { zCustomQuery, zCustomMutation, zid } from "convex-helpers/server/zod4"
import { z } from "zod"

import { query, mutation } from "./_generated/server"
import { NotFoundError } from "./schemas/errors"

const zQuery = zCustomQuery(query, NoOp)
const zMutation = zCustomMutation(mutation, NoOp)

// Public query - anyone can view todos
export const list = zQuery({
	args: {},
	handler: async (ctx) => {
		return await ctx.db.query("todos").order("desc").collect()
	},
})

// Public mutation - anyone can add todos
export const add = zMutation({
	args: { text: z.string().min(1, "Text is required") },
	handler: async (ctx, { text }) => {
		return await ctx.db.insert("todos", { text, completed: false })
	},
})

// Public mutation - anyone can toggle todos
export const toggle = zMutation({
	args: { id: zid("todos") },
	handler: async (ctx, { id }) => {
		const todo = await ctx.db.get(id)
		if (!todo) {
			throw NotFoundError("Todo")
		}
		return await ctx.db.patch(id, { completed: !todo.completed })
	},
})

// Public mutation - anyone can remove todos
export const remove = zMutation({
	args: { id: zid("todos") },
	handler: async (ctx, { id }) => {
		return await ctx.db.delete(id)
	},
})
