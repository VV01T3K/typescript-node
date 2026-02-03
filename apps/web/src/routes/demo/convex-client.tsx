import { createFileRoute } from "@tanstack/react-router";

import { ConvexTodos } from "./convex";

export const Route = createFileRoute("/demo/convex-client")({
	ssr: false,
	component: ConvexTodos,
});
