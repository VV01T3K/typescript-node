import { convexQuery, useConvexMutation } from "@convex-dev/react-query";
import { api } from "@repo/backend/convex/_generated/api";
import { Id } from "@repo/backend/convex/_generated/dataModel";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Trash2, Plus, Check, Circle, Zap, Loader2, AlertCircle, RotateCcw } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/demo/convex-tanstack-ssr-optimistic-extended")({
	loader: async ({ context }) => {
		await context.queryClient.ensureQueryData(convexQuery(api.todos.list, {}));
	},
	component: ConvexTanStackSsrOptimisticDemo,
});

// Track which items are being mutated for visual feedback
type PendingMutation = {
	type: "add" | "toggle" | "remove";
	id: Id<"todos">;
	text?: string; // For pending adds
};

function ConvexTanStackSsrOptimisticDemo() {
	const { data: todos } = useSuspenseQuery(convexQuery(api.todos.list, {}));

	const addTodoMutation = useConvexMutation(api.todos.add);
	const toggleTodoMutation = useConvexMutation(api.todos.toggle);
	const removeTodoMutation = useConvexMutation(api.todos.remove);

	// Track pending mutations for UI feedback
	const [pendingMutations, setPendingMutations] = useState<PendingMutation[]>([]);
	const [failedAdd, setFailedAdd] = useState<{
		text: string;
		error: string;
	} | null>(null);

	const addTodo = addTodoMutation.withOptimisticUpdate((localStore, args) => {
		const { text } = args;
		const existingTodos = localStore.getQuery(api.todos.list, {});
		if (existingTodos !== undefined) {
			const now = Date.now();
			const newTodo = {
				// oxlint-disable-next-line no-unsafe-type-assertion
				_id: crypto.randomUUID() as Id<"todos">,
				_creationTime: now,
				text,
				completed: false,
			};
			// Prepend since list is ordered desc
			localStore.setQuery(api.todos.list, {}, [newTodo, ...existingTodos]);
		}
	});

	const toggleTodo = toggleTodoMutation.withOptimisticUpdate((localStore, args) => {
		const { id } = args;
		const existingTodos = localStore.getQuery(api.todos.list, {});
		if (existingTodos !== undefined) {
			const updatedTodos = existingTodos.map((todo) =>
				todo._id === id ? { ...todo, completed: !todo.completed } : todo,
			);
			localStore.setQuery(api.todos.list, {}, updatedTodos);
		}
	});

	const removeTodo = removeTodoMutation.withOptimisticUpdate((localStore, args) => {
		const { id } = args;
		const existingTodos = localStore.getQuery(api.todos.list, {});
		if (existingTodos !== undefined) {
			const filteredTodos = existingTodos.filter((todo) => todo._id !== id);
			localStore.setQuery(api.todos.list, {}, filteredTodos);
		}
	});

	const [newTodo, setNewTodo] = useState("");

	const handleAddTodo = async () => {
		if (newTodo.trim()) {
			const text = newTodo.trim();
			// oxlint-disable-next-line no-unsafe-type-assertion
			const tempId = crypto.randomUUID() as Id<"todos">;
			setNewTodo("");
			setFailedAdd(null);
			setPendingMutations((prev) => [...prev, { type: "add", id: tempId, text }]);
			try {
				await addTodo({ text });
			} catch (error) {
				setFailedAdd({
					text,
					error: error instanceof Error ? error.message : "Failed to add todo",
				});
			} finally {
				setPendingMutations((prev) => prev.filter((m) => !(m.type === "add" && m.id === tempId)));
			}
		}
	};

	const handleRetryAdd = async () => {
		if (failedAdd) {
			const { text } = failedAdd;
			setFailedAdd(null);
			try {
				await addTodo({ text });
			} catch (error) {
				setFailedAdd({
					text,
					error: error instanceof Error ? error.message : "Failed to add todo",
				});
			}
		}
	};

	const handleToggleTodo = async (id: Id<"todos">) => {
		setPendingMutations((prev) => [...prev, { type: "toggle", id }]);
		try {
			await toggleTodo({ id });
		} finally {
			setPendingMutations((prev) => prev.filter((m) => !(m.type === "toggle" && m.id === id)));
		}
	};

	const handleRemoveTodo = async (id: Id<"todos">) => {
		setPendingMutations((prev) => [...prev, { type: "remove", id }]);
		try {
			await removeTodo({ id });
		} finally {
			setPendingMutations((prev) => prev.filter((m) => !(m.type === "remove" && m.id === id)));
		}
	};

	const isPendingToggle = (id: Id<"todos">) =>
		pendingMutations.some((m) => m.type === "toggle" && m.id === id);

	const isPendingRemove = (id: Id<"todos">) =>
		pendingMutations.some((m) => m.type === "remove" && m.id === id);

	const pendingAdds = pendingMutations.filter((m) => m.type === "add");

	const completedCount = todos?.filter((todo) => todo.completed).length || 0;
	const totalCount = todos?.length || 0;
	const hasPendingMutations = pendingMutations.length > 0;

	return (
		<div
			className="flex min-h-screen items-center justify-center p-4"
			style={{
				background:
					"linear-gradient(135deg, #1e3a5f 0%, #2d5a87 25%, #3d7ab5 50%, #4d9ad3 75%, #6bb5e8 100%)",
			}}
		>
			<div className="w-full max-w-2xl">
				{/* Header Card */}
				<div className="mb-6 rounded-2xl border border-blue-200/50 bg-white/95 p-8 shadow-2xl backdrop-blur-sm">
					<div className="text-center">
						<h1 className="mb-2 text-4xl font-bold text-blue-800">Convex + TanStack Query (SSR)</h1>
						<div className="mb-2 flex items-center justify-center gap-2">
							<Zap size={18} className="text-yellow-500" />
							<p className="text-lg text-blue-600">With Optimistic Updates</p>
							<Zap size={18} className="text-yellow-500" />
						</div>
						<p className="text-sm text-gray-500">UI updates instantly before server confirmation</p>
						{totalCount > 0 && (
							<div className="mt-4 flex items-center justify-center space-x-6 text-sm">
								<span className="font-medium text-blue-700">{completedCount} completed</span>
								<span className="text-gray-600">{totalCount - completedCount} remaining</span>
								{hasPendingMutations && (
									<span className="flex items-center gap-1 text-amber-600">
										<Loader2 size={14} className="animate-spin" />
										Syncing...
									</span>
								)}
							</div>
						)}
					</div>
				</div>

				{/* Add Todo Card */}
				<div className="mb-6 rounded-2xl border border-blue-200/50 bg-white/95 p-6 shadow-xl backdrop-blur-sm">
					<div className="flex gap-3">
						<input
							type="text"
							value={newTodo}
							onChange={(e) => setNewTodo(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === "Enter") {
									void handleAddTodo();
								}
							}}
							placeholder="What needs to be done?"
							className="flex-1 rounded-xl border-2 border-blue-200 bg-white/80 px-4 py-3 text-gray-800 placeholder-gray-500 transition-colors focus:border-blue-400 focus:outline-none"
						/>
						<button
							onClick={handleAddTodo}
							disabled={!newTodo.trim()}
							className="flex items-center gap-2 rounded-xl bg-linear-to-r from-blue-500 to-blue-600 px-6 py-3 font-semibold text-white shadow-lg transition-all duration-200 hover:from-blue-600 hover:to-blue-700 hover:shadow-xl disabled:cursor-not-allowed disabled:from-gray-300 disabled:to-gray-400"
						>
							<Plus size={20} />
							Add
						</button>
					</div>

					{/* Failed add error with retry */}
					{failedAdd && (
						<div className="mt-3 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3">
							<div className="flex items-center gap-2 text-red-700">
								<AlertCircle size={18} />
								<span>
									Failed to add "{failedAdd.text}": {failedAdd.error}
								</span>
							</div>
							<button
								onClick={handleRetryAdd}
								className="flex items-center gap-1 rounded-lg bg-red-100 px-3 py-1 text-sm font-medium text-red-700 transition-colors hover:bg-red-200"
							>
								<RotateCcw size={14} />
								Retry
							</button>
						</div>
					)}
				</div>

				{/* Todos List */}
				<div className="overflow-hidden rounded-2xl border border-blue-200/50 bg-white/95 shadow-xl backdrop-blur-sm">
					{todos?.length === 0 && pendingAdds.length === 0 ? (
						<div className="p-12 text-center">
							<Circle size={48} className="mx-auto mb-4 text-blue-300" />
							<h3 className="mb-2 text-xl font-semibold text-blue-800">No todos yet</h3>
							<p className="text-blue-600">Add your first todo above to get started!</p>
						</div>
					) : (
						<div className="divide-y divide-blue-100">
							{/* Show pending adds at the top with visual indicator */}
							{pendingAdds.map((pending) => (
								<div
									key={`pending-${pending.id}`}
									className="flex items-center gap-4 bg-blue-50/50 p-4 opacity-60"
								>
									<div className="flex h-6 w-6 shrink-0 items-center justify-center">
										<Loader2 size={18} className="animate-spin text-blue-400" />
									</div>
									<span className="flex-1 text-lg text-gray-600 italic">{pending.text}</span>
									<span className="text-xs text-blue-500">Adding...</span>
								</div>
							))}

							{todos?.map((todo, index) => {
								const isToggling = isPendingToggle(todo._id);
								const isRemoving = isPendingRemove(todo._id);
								const isPending = isToggling || isRemoving;

								return (
									<div
										key={todo._id}
										className={`flex items-center gap-4 p-4 transition-all hover:bg-blue-50/50 ${
											todo.completed ? "opacity-75" : ""
										} ${isPending ? "bg-amber-50/50" : ""} ${isRemoving ? "opacity-40" : ""}`}
										style={{
											animationDelay: `${index * 50}ms`,
										}}
									>
										<button
											onClick={() => handleToggleTodo(todo._id)}
											disabled={isPending}
											className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200 ${
												todo.completed
													? "border-blue-500 bg-blue-500 text-white"
													: "border-blue-300 text-transparent hover:border-blue-400 hover:text-blue-400"
											} ${isPending ? "cursor-wait" : ""}`}
										>
											{isToggling ? (
												<Loader2 size={12} className="animate-spin" />
											) : (
												<Check size={14} />
											)}
										</button>

										<span
											className={`flex-1 text-lg transition-all duration-200 ${
												todo.completed ? "text-gray-500 line-through" : "text-gray-800"
											}`}
										>
											{todo.text}
										</span>

										{isPending && (
											<span className="text-xs text-amber-600">
												{isToggling ? "Updating..." : "Removing..."}
											</span>
										)}

										<button
											onClick={() => handleRemoveTodo(todo._id)}
											disabled={isPending}
											className={`shrink-0 rounded-lg p-2 text-red-400 transition-colors hover:bg-red-50 hover:text-red-600 ${
												isPending ? "cursor-wait opacity-50" : ""
											}`}
										>
											{isRemoving ? (
												<Loader2 size={18} className="animate-spin" />
											) : (
												<Trash2 size={18} />
											)}
										</button>
									</div>
								);
							})}
						</div>
					)}
				</div>

				{/* Footer */}
				<div className="mt-6 text-center">
					<p className="text-sm text-blue-100/80">
						Built with Convex + TanStack Query • SSR + Optimistic Updates
					</p>
				</div>
			</div>
		</div>
	);
}
