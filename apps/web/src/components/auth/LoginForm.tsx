import { LoginFormUI } from "@repo/ui/components/login-form-ui";
import { Button } from "@repo/ui/components/ui/button";
import { Field, FieldError, FieldLabel } from "@repo/ui/components/ui/field";
import { Input } from "@repo/ui/components/ui/input";
import { useForm } from "@tanstack/react-form";

import {
	composeValidators,
	required,
	email as emailValidator,
	toFormValidator,
} from "@/lib/validation";

interface LoginFormProps {
	onSubmit: (email: string, password: string) => Promise<void>;
	error?: string | null;
	loading?: boolean;
	signupHref?: string;
}

export function LoginForm({
	onSubmit,
	error,
	loading = false,
	signupHref = "/auth/signup",
}: LoginFormProps) {
	const form = useForm({
		defaultValues: {
			email: "",
			password: "",
		},
		onSubmit: async ({ value }) => {
			await onSubmit(value.email, value.password);
		},
	});

	return (
		<LoginFormUI error={error} loading={loading} signupHref={signupHref}>
			<form
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					void form.handleSubmit();
				}}
			>
				<div className="flex flex-col gap-5">
					<form.Field
						name="email"
						validators={{
							onBlur: toFormValidator(composeValidators(required("Email"), emailValidator)),
						}}
					>
						{(field) => (
							<Field>
								<FieldLabel htmlFor={field.name}>Email</FieldLabel>
								<Input
									id={field.name}
									type="text"
									placeholder="m@example.com"
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={(e) => field.handleChange(e.target.value)}
									disabled={loading}
									className={field.state.meta.errors.length > 0 ? "border-destructive" : ""}
								/>
								<FieldError errors={field.state.meta.errors.map((msg) => ({ message: msg }))} />
							</Field>
						)}
					</form.Field>

					<form.Field
						name="password"
						validators={{
							onBlur: toFormValidator(required("Password")),
						}}
					>
						{(field) => (
							<Field>
								<div className="flex items-center">
									<FieldLabel htmlFor={field.name}>Password</FieldLabel>
									<a href="#" className="ml-auto text-sm underline-offset-4 hover:underline">
										Forgot your password?
									</a>
								</div>
								<Input
									id={field.name}
									type="password"
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={(e) => field.handleChange(e.target.value)}
									disabled={loading}
									className={field.state.meta.errors.length > 0 ? "border-destructive" : ""}
								/>
								<FieldError errors={field.state.meta.errors.map((msg) => ({ message: msg }))} />
							</Field>
						)}
					</form.Field>

					<Button type="submit" disabled={loading || !form.state.canSubmit}>
						{loading ? "Logging in..." : "Login"}
					</Button>
				</div>
			</form>
		</LoginFormUI>
	);
}
