import { Button } from "@repo/ui";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/demo/shared-ui")({
	component: SharedUIDemo,
});

function SharedUIDemo() {
	return (
		<div className="container mx-auto p-8">
			<h1 className="mb-6 text-3xl font-bold">Shared UI Components Demo</h1>
			<p className="text-muted-foreground mb-8">
				These components are imported from{" "}
				<code className="bg-muted rounded px-2 py-1">@repo/ui</code> package
			</p>

			<section className="space-y-6">
				<div>
					<h2 className="mb-4 text-xl font-semibold">Button Variants</h2>
					<div className="flex flex-wrap gap-3">
						<Button variant="default">Default</Button>
						<Button variant="secondary">Secondary</Button>
						<Button variant="outline">Outline</Button>
						<Button variant="ghost">Ghost</Button>
						<Button variant="destructive">Destructive</Button>
						<Button variant="link">Link</Button>
					</div>
				</div>

				<div>
					<h2 className="mb-4 text-xl font-semibold">Button Sizes</h2>
					<div className="flex flex-wrap items-center gap-3">
						<Button size="xs">Extra Small</Button>
						<Button size="sm">Small</Button>
						<Button size="default">Default</Button>
						<Button size="lg">Large</Button>
					</div>
				</div>

				<div>
					<h2 className="mb-4 text-xl font-semibold">Icon Buttons</h2>
					<div className="flex flex-wrap items-center gap-3">
						<Button size="icon-xs" variant="outline">
							<span>✓</span>
						</Button>
						<Button size="icon-sm" variant="outline">
							<span>✓</span>
						</Button>
						<Button size="icon" variant="outline">
							<span>✓</span>
						</Button>
						<Button size="icon-lg" variant="outline">
							<span>✓</span>
						</Button>
					</div>
				</div>

				<div>
					<h2 className="mb-4 text-xl font-semibold">Disabled State</h2>
					<div className="flex flex-wrap gap-3">
						<Button disabled>Disabled Default</Button>
						<Button disabled variant="outline">
							Disabled Outline
						</Button>
					</div>
				</div>
			</section>

			<div className="bg-muted mt-12 rounded-lg p-6">
				<h3 className="mb-2 text-lg font-semibold">Usage Example</h3>
				<pre className="bg-background overflow-x-auto rounded p-4">
					<code>{`import { Button } from "@repo/ui"

function MyComponent() {
  return <Button variant="outline">Click me</Button>
}`}</code>
				</pre>
			</div>
		</div>
	);
}
