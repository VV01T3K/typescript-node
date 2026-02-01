import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import { authClient } from "../../lib/auth-client";
import { Link } from "@tanstack/react-router";
import { LogOut, Loader2 } from "lucide-react";

export function AuthButtons() {
  const handleSignOut = async () => {
    await authClient.signOut();
  };

  return (
    <div className="flex items-center gap-3">
      <AuthLoading>
        <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
      </AuthLoading>

      <Authenticated>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-300 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </Authenticated>

      <Unauthenticated>
        <Link
          to="/auth/login"
          className="px-4 py-2 text-sm font-medium text-white bg-cyan-600 hover:bg-cyan-700 rounded-lg transition-colors"
        >
          Sign In
        </Link>
      </Unauthenticated>
    </div>
  );
}
