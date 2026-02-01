import { useCallback, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { convexQuery, useConvexMutation } from "@convex-dev/react-query";
import { Trash2, Plus, Check, Circle } from "lucide-react";

import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";

export const Route = createFileRoute("/demo/convex-tanstack")({
  ssr: false,
  component: ConvexTanStackDemo,
});

function ConvexTanStackDemo() {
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
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background:
          "linear-gradient(135deg, #1e3a5f 0%, #2d5a87 25%, #3d7ab5 50%, #4d9ad3 75%, #6bb5e8 100%)",
      }}
    >
      <div className="w-full max-w-2xl">
        {/* Header Card */}
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl border border-blue-200/50 p-8 mb-6">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-blue-800 mb-2">Convex + TanStack Query</h1>
            <p className="text-blue-600 text-lg">Unified devtools & real-time sync</p>
            {totalCount > 0 && (
              <div className="mt-4 flex justify-center space-x-6 text-sm">
                <span className="text-blue-700 font-medium">{completedCount} completed</span>
                <span className="text-gray-600">{totalCount - completedCount} remaining</span>
              </div>
            )}
          </div>
        </div>

        {/* Add Todo Card */}
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl border border-blue-200/50 p-6 mb-6">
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
              className="flex-1 px-4 py-3 rounded-xl border-2 border-blue-200 focus:border-blue-400 focus:outline-none text-gray-800 placeholder-gray-500 bg-white/80 transition-colors"
            />
            <button
              onClick={handleAddTodo}
              disabled={!newTodo.trim()}
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 flex items-center gap-2 shadow-lg hover:shadow-xl"
            >
              <Plus size={20} />
              Add
            </button>
          </div>
        </div>

        {/* Todos List */}
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl border border-blue-200/50 overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-blue-600">Loading todos...</p>
            </div>
          ) : error ? (
            <div className="p-8 text-center">
              <p className="text-red-600">Error: {error.message}</p>
            </div>
          ) : todos?.length === 0 ? (
            <div className="p-12 text-center">
              <Circle size={48} className="text-blue-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-blue-800 mb-2">No todos yet</h3>
              <p className="text-blue-600">Add your first todo above to get started!</p>
            </div>
          ) : (
            <div className="divide-y divide-blue-100">
              {todos?.map((todo, index) => (
                <div
                  key={todo._id}
                  className={`p-4 flex items-center gap-4 hover:bg-blue-50/50 transition-colors ${
                    todo.completed ? "opacity-75" : ""
                  }`}
                  style={{
                    animationDelay: `${index * 50}ms`,
                  }}
                >
                  <button
                    onClick={() => handleToggleTodo(todo._id)}
                    className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                      todo.completed
                        ? "bg-blue-500 border-blue-500 text-white"
                        : "border-blue-300 hover:border-blue-400 text-transparent hover:text-blue-400"
                    }`}
                  >
                    <Check size={14} />
                  </button>

                  <span
                    className={`flex-1 text-lg transition-all duration-200 ${
                      todo.completed ? "line-through text-gray-500" : "text-gray-800"
                    }`}
                  >
                    {todo.text}
                  </span>

                  <button
                    onClick={() => handleRemoveTodo(todo._id)}
                    className="flex-shrink-0 p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-blue-100/80 text-sm">
            Built with Convex + TanStack Query • Open devtools to see queries
          </p>
        </div>
      </div>
    </div>
  );
}
