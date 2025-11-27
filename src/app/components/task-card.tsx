"use client";

import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
  type MutableRefObject
} from "react";
import clsx from "clsx";
import { format } from "date-fns";
import { useKanbanStore } from "./kanban-store";
import type { Task } from "./kanban-types";

interface TaskCardProps extends React.HTMLAttributes<HTMLDivElement> {
  task: Task;
  isDragging?: boolean;
}

const badgeColors = [
  "bg-blue-500/20 text-blue-200",
  "bg-amber-500/20 text-amber-200",
  "bg-emerald-500/20 text-emerald-200",
  "bg-purple-500/20 text-purple-200"
];

const TaskCard = forwardRef<HTMLDivElement, TaskCardProps>(
  ({ task, isDragging = false, className, ...rest }, ref) => {
    const dispatch = useKanbanStore((state) => state.dispatch);
    const [isExpanded, setExpanded] = useState(false);
    const localRef = useRef<HTMLDivElement | null>(null);

    useImperativeHandle(ref, () => localRef.current as HTMLDivElement, []);

    const setRef = (node: HTMLDivElement | null) => {
      localRef.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        (ref as MutableRefObject<HTMLDivElement | null>).current = node;
      }
    };

    const deleteTask = () =>
      dispatch({ type: "deleteTask", payload: { id: task.id } });

    return (
      <div
        ref={setRef}
        className={clsx(
          "group rounded-2xl border border-white/5 bg-surface/80 p-4 shadow-lg shadow-black/50 backdrop-blur-lg transition hover:border-white/15",
          isDragging && "border-accent bg-accent/10",
          className
        )}
        {...rest}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-white">{task.title}</h3>
            {task.assignee && (
              <p className="text-xs text-white/50">Owner: {task.assignee}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {task.dueDate && (
              <span className="rounded-full bg-white/5 px-2 py-1 text-xs text-white/60">
                Due {format(new Date(task.dueDate), "MMM d")}
              </span>
            )}
            <button
              type="button"
              onClick={deleteTask}
              className="hidden rounded-full border border-white/10 p-1 text-white/40 transition hover:border-rose-400/50 hover:text-rose-200 group-hover:inline-flex"
              aria-label="Delete task"
            >
              ×
            </button>
          </div>
        </div>

        {task.description && (
          <p
            className={clsx(
              "mt-3 text-sm text-white/70 transition-all",
              !isExpanded && "line-clamp-3"
            )}
          >
            {task.description}
          </p>
        )}

        {task.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {task.tags.map((tag, index) => (
              <span
                key={tag}
                className={clsx(
                  "rounded-full px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide",
                  badgeColors[index % badgeColors.length]
                )}
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {task.description && task.description.length > 120 && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="mt-3 text-xs font-medium text-accent transition hover:brightness-125"
          >
            {isExpanded ? "Show less" : "Show more"}
          </button>
        )}
      </div>
    );
  }
);

TaskCard.displayName = "TaskCard";

export default TaskCard;
