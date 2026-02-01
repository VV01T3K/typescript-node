import { zCustomQuery, zCustomMutation, zid } from "convex-helpers/server/zod4";
import { NoOp } from "convex-helpers/server/customFunctions";
import { query, mutation } from "./_generated/server";
import { z } from "zod";
import { AuthError, NotFoundError } from "./schemas/errors";

const zQuery = zCustomQuery(query, NoOp);
const zMutation = zCustomMutation(mutation, NoOp);

/**
 * Require authentication for a Convex function.
 * Throws a typed AuthError if not authenticated.
 */
async function requireAuth(ctx: { auth: { getUserIdentity: () => Promise<unknown> } }) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw AuthError.required();
  }
  return identity;
}

// Public query - anyone can view todos
export const list = zQuery({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("todos").order("desc").collect();
  },
});

// Protected mutation - requires authentication
export const add = zMutation({
  args: { text: z.string().min(1, "Text is required") },
  handler: async (ctx, { text }) => {
    await requireAuth(ctx);
    return await ctx.db.insert("todos", { text, completed: false });
  },
});

// Protected mutation - requires authentication
export const toggle = zMutation({
  args: { id: zid("todos") },
  handler: async (ctx, { id }) => {
    await requireAuth(ctx);
    const todo = await ctx.db.get(id);
    if (!todo) {
      throw NotFoundError("Todo");
    }
    return await ctx.db.patch(id, { completed: !todo.completed });
  },
});

// Protected mutation - requires authentication
export const remove = zMutation({
  args: { id: zid("todos") },
  handler: async (ctx, { id }) => {
    await requireAuth(ctx);
    return await ctx.db.delete(id);
  },
});
