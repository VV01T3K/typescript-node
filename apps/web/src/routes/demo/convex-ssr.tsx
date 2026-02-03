import { api } from "@repo/backend/convex/_generated/api";
import { createFileRoute } from "@tanstack/react-router";
import { ConvexHttpClient } from "convex/browser";

import { env } from "@/env";

import { ConvexTodos } from "./convex";

export const Route = createFileRoute("/demo/convex-ssr")({
	loader: async () => {
		// Prefetch todos data using Convex HTTP client
		const client = new ConvexHttpClient(env.CONVEX_URL);
		await client.query(api.todos.list, {});
	},
	component: ConvexTodos,
});
