"use client";

import { useEffect, useState } from "react";
import { Check, Trash2, LogOut, Circle } from "lucide-react";
import { AiTaskCapture } from "@/components/ai-task-capture";

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: "inbox" | "active" | "completed" | "cancelled";
  createdAt: string;
};

export function Dashboard({ email }: { email: string }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    const response = await fetch("/api/tasks", { cache: "no-store" });
    if (!response.ok) throw new Error("Could not load your inbox.");
    const data = await response.json();
    setTasks(data.tasks);
  }

  useEffect(() => {
    load()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function updateTask(id: string, status: "active" | "completed") {
    const response = await fetch("/api/tasks/" + id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) {
      setError("Task update failed.");
      return;
    }
    const data = await response.json();
    setTasks((previous) =>
      previous.map((task) => (task.id === id ? data.task : task)),
    );
  }

  async function deleteTask(id: string) {
    const response = await fetch("/api/tasks/" + id, { method: "DELETE" });
    if (!response.ok) {
      setError("Task deletion failed.");
      return;
    }
    setTasks((previous) => previous.filter((task) => task.id !== id));
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.reload();
  }

  const open = tasks.filter(
    (task) => task.status !== "completed" && task.status !== "cancelled",
  );
  const done = tasks.filter((task) => task.status === "completed");
  const date = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-5 py-8 sm:px-8 sm:py-12">
      <header className="flex items-start justify-between border-b border-neutral-200 pb-6">
        <div>
          <div className="text-[10px] font-semibold tracking-[.3em] text-neutral-500">
            EIGHTY8 STUDIO
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            LifeOS<span className="text-red-600">.</span>
          </h1>
        </div>
        <button
          onClick={logout}
          aria-label="Sign out"
          className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100"
        >
          <LogOut size={18} />
        </button>
      </header>

      <section className="py-10 sm:py-14">
        <p className="text-sm text-neutral-500">{date}</p>
        <h2 className="mt-3 text-3xl font-medium tracking-tight sm:text-4xl">
          Make room for what matters.
        </h2>
        <p className="mt-2 text-sm text-neutral-500">
          A quieter place to think, prioritize and execute.
        </p>

        <AiTaskCapture
          onSaved={(task) => {
            setTasks((previous) => [task, ...previous]);
            setError("");
          }}
        />
        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      </section>

      <section className="grid gap-12 md:grid-cols-[1fr_260px]">
        <div>
          <div className="flex items-baseline justify-between">
            <h3 className="text-lg font-semibold">Inbox</h3>
            <span className="text-xs text-neutral-400">{open.length} open</span>
          </div>
          <div className="mt-4 divide-y divide-neutral-200 border-y border-neutral-200">
            {loading ? (
              <p className="py-8 text-sm text-neutral-400">Loading your tasks…</p>
            ) : open.length === 0 ? (
              <p className="py-8 text-sm text-neutral-400">
                Nothing here yet. Capture what’s on your mind.
              </p>
            ) : (
              open.map((task) => (
                <div key={task.id} className="group flex items-center gap-3 py-4">
                  <button
                    aria-label={"Complete " + task.title}
                    onClick={() => updateTask(task.id, "completed")}
                    className="text-neutral-400 hover:text-red-600"
                  >
                    <Circle size={19} />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm">{task.title}</p>
                    <p className="mt-1 text-[11px] uppercase tracking-wider text-neutral-400">
                      {task.status}
                    </p>
                  </div>
                  <button
                    aria-label={"Delete " + task.title}
                    onClick={() => deleteTask(task.id)}
                    className="p-2 text-neutral-300 opacity-100 hover:text-red-600 sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))
            )}
          </div>

          {done.length > 0 && (
            <div className="mt-8">
              <h3 className="text-sm font-semibold text-neutral-500">
                Completed · {done.length}
              </h3>
              <div className="mt-3 space-y-3">
                {done.map((task) => (
                  <div key={task.id} className="flex items-center gap-3 text-sm text-neutral-400">
                    <Check size={16} className="text-red-600" />
                    <span className="line-through">{task.title}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.18em] text-neutral-400">
              Your system
            </p>
            <nav className="mt-4 space-y-3 text-sm text-neutral-600">
              <p className="text-neutral-900">Today</p>
              <p>Goals <span className="text-xs text-neutral-400">Coming next</span></p>
              <p>Tasks</p>
              <p>Calendar</p>
              <p>Review</p>
              <p>Settings</p>
            </nav>
          </div>
          <div className="border-t border-neutral-200 pt-4">
            <p className="text-xs text-neutral-400">Signed in as</p>
            <p className="mt-1 break-all text-xs text-neutral-600">{email}</p>
          </div>
        </aside>
      </section>

      <footer className="mt-16 border-t border-neutral-200 pt-5 text-xs text-neutral-400">
        Own your time. Protect your focus. Build your future.
      </footer>
    </main>
  );
}
