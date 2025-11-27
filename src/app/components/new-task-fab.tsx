"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import clsx from "clsx";
import { useKanbanStore } from "./kanban-store";
import type { ColumnId } from "./kanban-types";

const columns: Array<{ id: ColumnId; label: string }> = [
  { id: "backlog", label: "Backlog" },
  { id: "inProgress", label: "In Progress" },
  { id: "review", label: "Review" },
  { id: "done", label: "Done" }
];

const NewTaskFab = () => {
  const dispatch = useKanbanStore((state) => state.dispatch);
  const [isMounted, setMounted] = useState(false);
  const [isOpen, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [columnId, setColumnId] = useState<ColumnId>("backlog");
  const [assignee, setAssignee] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [tagString, setTagString] = useState("");

  const reset = () => {
    setTitle("");
    setDescription("");
    setColumnId("backlog");
    setAssignee("");
    setDueDate("");
    setTagString("");
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim()) return;

    const tags = tagString
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    dispatch({
      type: "addTask",
      payload: {
        title: title.trim(),
        description: description.trim() || undefined,
        columnId,
        assignee: assignee.trim() || undefined,
        dueDate: dueDate || undefined,
        tags
      }
    });
    reset();
    setOpen(false);
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 flex items-center gap-2 rounded-full bg-accent px-5 py-3 font-semibold text-accent-foreground shadow-[0_20px_40px_-16px_rgba(56,189,248,0.65)] transition hover:scale-105"
      >
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent-foreground/15 text-lg">
          +
        </span>
        New task
      </button>
      {isOpen &&
        isMounted &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-xl rounded-3xl border border-white/10 bg-surface/95 p-6 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.75)] backdrop-blur-lg">
              <header className="mb-4 flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-white">Create task</h2>
                  <p className="text-sm text-white/50">
                    Capture the work item and place it on the right track.
                  </p>
                </div>
                <button
                  onClick={() => {
                    reset();
                    setOpen(false);
                  }}
                  className="rounded-full border border-white/10 px-3 py-1 text-sm text-white/60 transition hover:border-white/40 hover:text-white"
                >
                  Close
                </button>
              </header>
              <form className="grid gap-4" onSubmit={submit}>
                <label className="grid gap-1 text-sm">
                  <span className="text-white/60">Title</span>
                  <input
                    required
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    className="rounded-2xl border border-white/10 bg-transparent px-4 py-2 text-white outline-none transition focus:border-accent"
                  />
                </label>
                <label className="grid gap-1 text-sm">
                  <span className="text-white/60">Description</span>
                  <textarea
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    className="rounded-2xl border border-white/10 bg-transparent px-4 py-2 text-white outline-none transition focus:border-accent"
                    rows={4}
                  />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-1 text-sm">
                    <span className="text-white/60">Column</span>
                    <select
                      value={columnId}
                      onChange={(event) =>
                        setColumnId(event.target.value as ColumnId)
                      }
                      className="rounded-2xl border border-white/10 bg-transparent px-4 py-2 text-white outline-none transition focus:border-accent"
                    >
                      {columns.map((column) => (
                        <option
                          key={column.id}
                          value={column.id}
                          className="bg-background text-white"
                        >
                          {column.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="grid gap-1 text-sm">
                    <span className="text-white/60">Assignee</span>
                    <input
                      value={assignee}
                      onChange={(event) => setAssignee(event.target.value)}
                      className="rounded-2xl border border-white/10 bg-transparent px-4 py-2 text-white outline-none transition focus:border-accent"
                    />
                  </label>
                  <label className="grid gap-1 text-sm">
                    <span className="text-white/60">Due date</span>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(event) => setDueDate(event.target.value)}
                      className="rounded-2xl border border-white/10 bg-transparent px-4 py-2 text-white outline-none transition focus:border-accent"
                    />
                  </label>
                  <label className="grid gap-1 text-sm">
                    <span className="text-white/60">Tags</span>
                    <input
                      value={tagString}
                      onChange={(event) => setTagString(event.target.value)}
                      placeholder="e.g. design, research"
                      className="rounded-2xl border border-white/10 bg-transparent px-4 py-2 text-white outline-none transition focus:border-accent"
                    />
                  </label>
                </div>
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      reset();
                      setOpen(false);
                    }}
                    className="rounded-xl border border-white/10 px-4 py-2 text-sm text-white/70 transition hover:border-white/30 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={clsx(
                      "rounded-xl bg-accent px-5 py-2 text-sm font-semibold text-accent-foreground transition",
                      !title.trim() && "cursor-not-allowed opacity-60"
                    )}
                    disabled={!title.trim()}
                  >
                    Create task
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

export default NewTaskFab;
