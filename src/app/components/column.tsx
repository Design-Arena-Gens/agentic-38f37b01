"use client";

import { FormEvent, ReactNode, useMemo, useState } from "react";
import { useKanbanStore } from "./kanban-store";
import type { ColumnId, Task } from "./kanban-types";

interface KanbanColumnProps {
  column: {
    id: ColumnId;
    title: string;
    taskIds: string[];
    tasks: Task[];
  };
  children: ReactNode;
  isActive?: boolean;
}

const colorMap: Record<ColumnId, string> = {
  backlog: "from-blue-500/20 to-blue-500/0 text-blue-200",
  inProgress: "from-amber-400/20 to-amber-400/0 text-amber-200",
  review: "from-purple-400/20 to-purple-400/0 text-purple-200",
  done: "from-emerald-400/20 to-emerald-400/0 text-emerald-200"
};

const KanbanColumn = ({ column, children, isActive = false }: KanbanColumnProps) => {
  const dispatch = useKanbanStore((state) => state.dispatch);
  const [isComposerOpen, setComposerOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const count = useMemo(() => column.tasks.length, [column.tasks]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim()) return;
    dispatch({
      type: "addTask",
      payload: {
        title: title.trim(),
        description: description.trim() || undefined,
        columnId: column.id,
        tags: []
      }
    });
    setTitle("");
    setDescription("");
    setComposerOpen(false);
  };

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="mb-3 flex items-center justify-between gap-2">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-white/40">
            {column.title}
          </p>
          <div
            className={`mt-1 inline-flex rounded-full bg-gradient-to-r px-3 py-1 text-xs font-medium ${colorMap[column.id]}`}
          >
            {count} {count === 1 ? "card" : "cards"}
          </div>
        </div>
        <button
          onClick={() => setComposerOpen((prev) => !prev)}
          className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-white/70 transition hover:border-white/30 hover:text-white"
        >
          {isComposerOpen ? "Close" : "Add"}
        </button>
      </header>

      {isComposerOpen && (
        <form
          onSubmit={submit}
          className="mb-3 flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/[0.06] p-3"
        >
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Task title"
            className="w-full rounded-xl border border-white/10 bg-transparent px-3 py-2 text-sm text-white outline-none transition focus:border-accent"
            autoFocus
          />
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Optional description"
            className="w-full rounded-xl border border-white/10 bg-transparent px-3 py-2 text-sm text-white outline-none transition focus:border-accent/80"
            rows={3}
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              className="rounded-xl border border-white/10 px-3 py-1 text-xs text-white/70 transition hover:border-white/30"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-accent px-4 py-1 text-xs font-semibold text-accent-foreground transition hover:brightness-110"
            >
              Add card
            </button>
          </div>
        </form>
      )}

      <div
        className={`scrollbar-thin flex-1 space-y-3 overflow-y-auto pb-2 ${
          isActive ? "drop-shadow-[0_0_20px_rgba(59,130,246,0.35)]" : ""
        }`}
      >
        {children}
      </div>
    </div>
  );
};

export default KanbanColumn;
