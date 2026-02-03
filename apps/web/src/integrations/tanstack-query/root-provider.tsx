import { ConvexQueryClient } from "@convex-dev/react-query";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

function getConvexUrl(): string {
	// In SSR, import.meta.env may not have VITE_ vars, so fall back to process.env
	if (typeof import.meta.env?.VITE_CONVEX_URL === "string") {
		return import.meta.env.VITE_CONVEX_URL;
	}
	if (typeof process !== "undefined" && process.env?.VITE_CONVEX_URL) {
		return process.env.VITE_CONVEX_URL;
	}
	throw new Error("VITE_CONVEX_URL environment variable is not set");
}

export function getContext() {
	// Create a new ConvexQueryClient instance for each request context
	// to avoid "already subscribed!" errors in SSR
	const convexQueryClient = new ConvexQueryClient(getConvexUrl());

	const queryClient = new QueryClient({
		defaultOptions: {
			queries: {
				queryFn: convexQueryClient.queryFn(),
				queryKeyHashFn: convexQueryClient.hashFn(),
			},
		},
	});

	convexQueryClient.connect(queryClient);

	return {
		queryClient,
		convexQueryClient,
	};
}

export function Provider({
	children,
	queryClient,
}: {
	children: React.ReactNode;
	queryClient: QueryClient;
}) {
	return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
