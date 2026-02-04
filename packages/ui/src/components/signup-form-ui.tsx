import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@repo/ui/components/ui/card";
import { FieldDescription, FieldGroup } from "@repo/ui/components/ui/field";
import { cn } from "@repo/ui/lib/utils";

export interface SignupFormUIProps {
	className?: string;
	error?: string | null;
	children: React.ReactNode;
}

export function SignupFormUI({ className, error, children }: SignupFormUIProps) {
	return (
		<div className={cn("flex flex-col gap-6", className)}>
			<Card>
				<CardHeader className="text-center">
					<CardTitle className="text-xl">Create your account</CardTitle>
					<CardDescription>Enter your details below to create your account</CardDescription>
				</CardHeader>
				<CardContent>
					{error && (
						<div className="bg-destructive/15 text-destructive border-destructive/50 mb-4 rounded-lg border p-3 text-sm">
							{error}
						</div>
					)}
					<FieldGroup>{children}</FieldGroup>
				</CardContent>
			</Card>
			<FieldDescription className="px-6 text-center">
				By clicking continue, you agree to our <a href="#">Terms of Service</a> and{" "}
				<a href="#">Privacy Policy</a>.
			</FieldDescription>
		</div>
	);
}
