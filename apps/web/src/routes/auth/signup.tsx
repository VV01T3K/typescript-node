import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { GalleryVerticalEnd } from "lucide-react";
import { useState } from "react";

import { SignupForm } from "@/components/auth/SignupForm";
import { signUpWithEmail } from "@/lib/auth-client";

export const Route = createFileRoute("/auth/signup")({
	component: SignupPage,
});

function SignupPage() {
	const navigate = useNavigate();
	const [error, setError] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);

	const handleSubmit = async (name: string, email: string, password: string) => {
		setError(null);
		setLoading(true);

		const result = await signUpWithEmail(email, password, name);

		result.match(
			() => {
				void navigate({ to: "/" });
			},
			(authError) => {
				setError(authError.message);
			},
		);

		setLoading(false);
	};

	return (
		<div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-zinc-950 p-6 md:p-10">
			<div className="flex w-full max-w-sm flex-col gap-6">
				<a href="#" className="flex items-center gap-2 self-center font-medium">
					<div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
						<GalleryVerticalEnd className="size-4" />
					</div>
					Acme Inc.
				</a>
				<SignupForm onSubmit={handleSubmit} error={error} loading={loading} />
			</div>
		</div>
	);
}
