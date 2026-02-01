import { ConvexBetterAuthProvider } from "@convex-dev/better-auth/react";
import type { ConvexQueryClient } from "@convex-dev/react-query";
import { authClient } from "../../lib/auth-client";

interface AppConvexProviderProps {
  children: React.ReactNode;
  convexQueryClient: ConvexQueryClient;
}

export default function AppConvexProvider({ children, convexQueryClient }: AppConvexProviderProps) {
  return (
    <ConvexBetterAuthProvider client={convexQueryClient.convexClient} authClient={authClient}>
      {children}
    </ConvexBetterAuthProvider>
  );
}
