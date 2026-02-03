import { zodToConvex } from "convex-helpers/server/zod4";
import { defineSchema, defineTable } from "convex/server";

import { todoSchema, productSchema } from "./schemas";

export default defineSchema({
	products: defineTable(zodToConvex(productSchema)),
	todos: defineTable(zodToConvex(todoSchema)),
});
