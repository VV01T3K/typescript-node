import type { ConvexQueryClient } from "@convex-dev/react-query"

import { ConvexProvider as BaseConvexProvider } from "convex/react"

interface AppConvexProviderProps {
	children: React.ReactNode
	convexQueryClient: ConvexQueryClient
}

export default function AppConvexProvider({ children, convexQueryClient }: AppConvexProviderProps) {
	return <BaseConvexProvider client={convexQueryClient.convexClient}>{children}</BaseConvexProvider>
}
