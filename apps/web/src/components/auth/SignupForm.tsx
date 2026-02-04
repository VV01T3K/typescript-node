import { SignupFormUI } from "@repo/ui/components/signup-form-ui";
import { Button } from "@repo/ui/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@repo/ui/components/ui/field";
import { Input } from "@repo/ui/components/ui/input";
import { useForm } from "@tanstack/react-form";

import {
	composeValidators,
	email as emailValidator,
	minLength,
	required,
	toFormValidator,
} from "@/lib/validation";

interface SignupFormProps {
	onSubmit: (name: string, email: string, password: string) => Promise<void>;
	error?: string | null;
	loading?: boolean;
	loginHref?: string;
}

export function SignupForm({
	onSubmit,
	error,
	loading = false,
	loginHref = "/auth/login",
}: SignupFormProps) {
	const form = useForm({
		defaultValues: {
			name: "",
			email: "",
			password: "",
			confirmPassword: "",
		},
		onSubmit: async ({ value }) => {
			await onSubmit(value.name, value.email, value.password);
		},
	});

	return (
		<SignupFormUI error={error}>
			<form
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					void form.handleSubmit();
				}}
			>
				<div className="flex flex-col gap-5">
					<form.Field
						name="name"
						validators={{
							onBlur: toFormValidator(required("Name")),
						}}
					>
						{(field) => (
							<Field>
								<FieldLabel htmlFor={field.name}>Full Name</FieldLabel>
								<Input
									id={field.name}
									type="text"
									placeholder="John Doe"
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
							onBlur: toFormValidator(composeValidators(required("Password"), minLength(8))),
						}}
					>
						{(field) => (
							<Field>
								<FieldLabel htmlFor={field.name}>Password</FieldLabel>
								<Input
									id={field.name}
									type="password"
									value={field.state.value}
									onBlur={field.handleBlur}
									onChange={(e) => field.handleChange(e.target.value)}
									disabled={loading}
									className={field.state.meta.errors.length > 0 ? "border-destructive" : ""}
								/>
								<FieldDescription>Must be at least 8 characters long.</FieldDescription>
								<FieldError errors={field.state.meta.errors.map((msg) => ({ message: msg }))} />
							</Field>
						)}
					</form.Field>

					<form.Field
						name="confirmPassword"
						validators={{
							onBlur: toFormValidator(required("Confirm password")),
							onChangeListenTo: ["password"],
							onChange: ({ value, fieldApi }) => {
								const password = fieldApi.form.getFieldValue("password");
								if (value && password && value !== password) {
									return "Passwords do not match";
								}
								return undefined;
							},
						}}
					>
						{(field) => (
							<Field>
								<FieldLabel htmlFor={field.name}>Confirm Password</FieldLabel>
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

					<Field>
						<Button type="submit" disabled={loading || !form.state.canSubmit}>
							{loading ? "Creating account..." : "Create Account"}
						</Button>
						<FieldDescription className="text-center">
							Already have an account? <a href={loginHref}>Sign in</a>
						</FieldDescription>
					</Field>
				</div>
			</form>
		</SignupFormUI>
	);
}
