import { convexQuery, useConvexMutation } from "@convex-dev/react-query";
import { api } from "@repo/backend/convex/_generated/api";
import { Id } from "@repo/backend/convex/_generated/dataModel";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Trash2, Plus, Check, Circle } from "lucide-react";
import { useCallback, useState } from "react";

export const Route = createFileRoute("/demo/convex-tanstack-client")({
	ssr: false,
	component: ConvexTanStackClientDemo,
});

function ConvexTanStackClientDemo() {
	// Using TanStack Query's useQuery with convexQuery helper
	// This gives you: devtools visibility, cache management, loading states
	const { data: todos, isLoading, error } = useQuery(convexQuery(api.todos.list, {}));

	// Convex mutations using the react-query integration
	const addTodo = useConvexMutation(api.todos.add);
	const toggleTodo = useConvexMutation(api.todos.toggle);
	const removeTodo = useConvexMutation(api.todos.remove);

	const [newTodo, setNewTodo] = useState("");

	const handleAddTodo = useCallback(async () => {
		if (newTodo.trim()) {
			await addTodo({ text: newTodo.trim() });
			setNewTodo("");
		}
	}, [addTodo, newTodo]);

	const handleToggleTodo = useCallback(
		async (id: Id<"todos">) => {
			await toggleTodo({ id });
		},
		[toggleTodo],
	);

	const handleRemoveTodo = useCallback(
		async (id: Id<"todos">) => {
			await removeTodo({ id });
		},
		[removeTodo],
	);

	const completedCount = todos?.filter((todo) => todo.completed).length || 0;
	const totalCount = todos?.length || 0;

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
						<h1 className="mb-2 text-4xl font-bold text-blue-800">
							Convex + TanStack Query (Client)
						</h1>
						<p className="text-lg text-blue-600">Client-side rendering only</p>
						{totalCount > 0 && (
							<div className="mt-4 flex justify-center space-x-6 text-sm">
								<span className="font-medium text-blue-700">{completedCount} completed</span>
								<span className="text-gray-600">{totalCount - completedCount} remaining</span>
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
				</div>

				{/* Todos List */}
				<div className="overflow-hidden rounded-2xl border border-blue-200/50 bg-white/95 shadow-xl backdrop-blur-sm">
					{isLoading ? (
						<div className="p-8 text-center">
							<div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-blue-500"></div>
							<p className="text-blue-600">Loading todos...</p>
						</div>
					) : error ? (
						<div className="p-8 text-center">
							<p className="text-red-600">Error: {error.message}</p>
						</div>
					) : todos?.length === 0 ? (
						<div className="p-12 text-center">
							<Circle size={48} className="mx-auto mb-4 text-blue-300" />
							<h3 className="mb-2 text-xl font-semibold text-blue-800">No todos yet</h3>
							<p className="text-blue-600">Add your first todo above to get started!</p>
						</div>
					) : (
						<div className="divide-y divide-blue-100">
							{todos?.map((todo, index) => (
								<div
									key={todo._id}
									className={`flex items-center gap-4 p-4 transition-colors hover:bg-blue-50/50 ${
										todo.completed ? "opacity-75" : ""
									}`}
									style={{
										animationDelay: `${index * 50}ms`,
									}}
								>
									<button
										onClick={() => handleToggleTodo(todo._id)}
										className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200 ${
											todo.completed
												? "border-blue-500 bg-blue-500 text-white"
												: "border-blue-300 text-transparent hover:border-blue-400 hover:text-blue-400"
										}`}
									>
										<Check size={14} />
									</button>

									<span
										className={`flex-1 text-lg transition-all duration-200 ${
											todo.completed ? "text-gray-500 line-through" : "text-gray-800"
										}`}
									>
										{todo.text}
									</span>

									<button
										onClick={() => handleRemoveTodo(todo._id)}
										className="shrink-0 rounded-lg p-2 text-red-400 transition-colors hover:bg-red-50 hover:text-red-600"
									>
										<Trash2 size={18} />
									</button>
								</div>
							))}
						</div>
					)}
				</div>

				{/* Footer */}
				<div className="mt-6 text-center">
					<p className="text-sm text-blue-100/80">
						Built with Convex + TanStack Query • Client-side only
					</p>
				</div>
			</div>
		</div>
	);
}
