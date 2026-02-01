import { ConvexBetterAuthProvider } from "@convex-dev/better-auth/react";
import { convexQueryClient } from "../convex-query-client";
import { authClient } from "../../lib/auth-client";

export default function AppConvexProvider({ children }: { children: React.ReactNode }) {
  return (
    <ConvexBetterAuthProvider client={convexQueryClient.convexClient} authClient={authClient}>
      {children}
    </ConvexBetterAuthProvider>
  );
}
