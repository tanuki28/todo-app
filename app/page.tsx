"use client";

import { useState, useRef, useEffect } from "react";

type Task = {
  id: string;
  text: string;
  completed: boolean;
  createdAt: Date;
};

type Filter = "all" | "active" | "completed";

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("todo-tasks");
    if (saved) {
      const parsed = JSON.parse(saved);
      setTasks(
        parsed.map((t: Task) => ({ ...t, createdAt: new Date(t.createdAt) }))
      );
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("todo-tasks", JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    setTasks((prev) => [
      {
        id: crypto.randomUUID(),
        text: trimmed,
        completed: false,
        createdAt: new Date(),
      },
      ...prev,
    ]);
    setInput("");
    inputRef.current?.focus();
  };

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const clearCompleted = () => {
    setTasks((prev) => prev.filter((t) => !t.completed));
  };

  const filteredTasks = tasks.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const activeCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-16">
      {/* ヘッダー */}
      <div className="w-full max-w-lg mb-10 text-center">
        <h1 className="text-4xl font-light tracking-widest text-gray-800 mb-1">
          ToDo
        </h1>
        <p className="text-sm text-gray-400 font-light tracking-wider">
          今日もひとつずつ、片付けよう
        </p>
      </div>

      {/* 入力エリア */}
      <div className="w-full max-w-lg mb-6">
        <div className="flex gap-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTask()}
            placeholder="新しいタスクを入力..."
            className="flex-1 px-4 py-3 text-sm text-gray-700 placeholder-gray-300 bg-transparent outline-none"
          />
          <button
            onClick={addTask}
            disabled={!input.trim()}
            className="px-5 py-3 bg-indigo-500 text-white text-sm font-medium rounded-xl hover:bg-indigo-600 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-150"
          >
            追加
          </button>
        </div>
      </div>

      {/* フィルター */}
      {tasks.length > 0 && (
        <div className="w-full max-w-lg mb-4 flex gap-1 bg-gray-100 rounded-xl p-1">
          {(
            [
              { key: "all", label: `すべて (${tasks.length})` },
              { key: "active", label: `未完了 (${activeCount})` },
              { key: "completed", label: `完了済み (${completedCount})` },
            ] as { key: Filter; label: string }[]
          ).map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`flex-1 py-2 text-xs font-medium rounded-lg transition-all duration-150 ${
                filter === key
                  ? "bg-white text-gray-800 shadow-sm"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {/* タスクリスト */}
      <div className="w-full max-w-lg">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-16 text-gray-300">
            <div className="text-5xl mb-4">
              {filter === "completed" ? "✓" : filter === "active" ? "○" : "✦"}
            </div>
            <p className="text-sm font-light tracking-wider">
              {filter === "completed"
                ? "完了したタスクはありません"
                : filter === "active"
                ? "未完了のタスクはありません"
                : "タスクを追加してみましょう"}
            </p>
          </div>
        ) : (
          <ul className="space-y-2">
            {filteredTasks.map((task) => (
              <li
                key={task.id}
                className="task-item flex items-center gap-3 bg-white rounded-2xl px-5 py-4 shadow-sm border border-gray-50"
              >
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleTask(task.id)}
                  className="checkbox-custom"
                />
                <span
                  className={`flex-1 text-sm leading-relaxed transition-all duration-200 ${
                    task.completed
                      ? "line-through text-gray-300"
                      : "text-gray-700"
                  }`}
                >
                  {task.text}
                </span>
                <button
                  onClick={() => deleteTask(task.id)}
                  className="delete-btn w-7 h-7 flex items-center justify-center rounded-full text-gray-300 hover:text-red-400 hover:bg-red-50 transition-all duration-150 text-lg leading-none"
                  aria-label="削除"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* 完了済みをクリア */}
        {completedCount > 0 && filter !== "active" && (
          <div className="mt-4 text-center">
            <button
              onClick={clearCompleted}
              className="text-xs text-gray-300 hover:text-red-400 transition-colors duration-150 underline underline-offset-2"
            >
              完了済みをすべて削除 ({completedCount}件)
            </button>
          </div>
        )}
      </div>

      {/* フッター */}
      <footer className="mt-16 text-xs text-gray-300 font-light tracking-wider">
        Enter キーでも追加できます
      </footer>
    </main>
  );
}
