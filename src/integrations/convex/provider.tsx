import { ConvexProvider } from "convex/react";
import { convexQueryClient } from "../convex-query-client";

export default function AppConvexProvider({ children }: { children: React.ReactNode }) {
  return <ConvexProvider client={convexQueryClient.convexClient}>{children}</ConvexProvider>;
}
