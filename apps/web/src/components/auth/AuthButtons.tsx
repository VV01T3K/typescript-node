import { Link } from "@tanstack/react-router";
import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import { LogOut, Loader2 } from "lucide-react";

import { authClient } from "../../lib/auth-client";

export function AuthButtons() {
	const handleSignOut = async () => {
		await authClient.signOut();
	};

	return (
		<div className="flex items-center gap-3">
			<AuthLoading>
				<Loader2 className="h-5 w-5 animate-spin text-gray-400" />
			</AuthLoading>

			<Authenticated>
				<button
					onClick={handleSignOut}
					className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-300 transition-colors hover:bg-gray-700 hover:text-white"
				>
					<LogOut className="h-4 w-4" />
					Sign Out
				</button>
			</Authenticated>

			<Unauthenticated>
				<Link
					to="/auth/login"
					className="rounded-lg bg-cyan-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-cyan-700"
				>
					Sign In
				</Link>
			</Unauthenticated>
		</div>
	);
}
