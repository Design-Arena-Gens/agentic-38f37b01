"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { nanoid } from "nanoid";
import type { ColumnId, KanbanState, Task } from "./kanban-types";

type Action =
  | {
      type: "addTask";
      payload: Omit<Task, "id" | "createdAt"> & { title: string };
    }
  | { type: "updateTask"; payload: { id: string; updates: Partial<Task> } }
  | { type: "deleteTask"; payload: { id: string } }
  | {
      type: "moveTask";
      payload: {
        id: string;
        destinationColumnId: ColumnId;
        destinationIndex: number;
      };
    }
  | {
      type: "reorderWithinColumn";
      payload: { columnId: ColumnId; sourceIndex: number; destinationIndex: number };
    };

interface KanbanStore extends KanbanState {
  dispatch: (action: Action) => void;
}

const initialState: KanbanState = {
  columns: {
    backlog: {
      id: "backlog",
      title: "Backlog",
      taskIds: []
    },
    inProgress: {
      id: "inProgress",
      title: "In Progress",
      taskIds: []
    },
    review: {
      id: "review",
      title: "Review",
      taskIds: []
    },
    done: {
      id: "done",
      title: "Done",
      taskIds: []
    }
  },
  tasks: {},
  columnOrder: ["backlog", "inProgress", "review", "done"]
};

const seedState = (): KanbanState => {
  const tasks: Record<string, Task> = {};
  const createTask = (
    title: string,
    columnId: ColumnId,
    extra: Partial<Task> = {}
  ) => {
    const id = nanoid(10);
    tasks[id] = {
      id,
      title,
      description: extra.description ?? "",
      columnId,
      createdAt: new Date().toISOString(),
      dueDate: extra.dueDate,
      tags: extra.tags ?? [],
      assignee: extra.assignee
    };
    return id;
  };

  const backlog = [
    createTask("Gather requirements", "backlog", {
      description: "Interview stakeholders and document business goals.",
      tags: ["discovery"]
    }),
    createTask("Define success metrics", "backlog", {
      description: "Outline OKRs and define north-star KPI.",
      tags: ["strategy", "analytics"]
    })
  ];

  const inProgress = [
    createTask("Design kanban layouts", "inProgress", {
      description: "Craft high-fidelity mocks for desktop and mobile.",
      tags: ["design"],
      assignee: "Amelia"
    }),
    createTask("Implement drag & drop", "inProgress", {
      description: "Integrate drag-and-drop with accessible keyboard controls.",
      tags: ["frontend", "priority"],
      assignee: "Kai"
    })
  ];

  const review = [
    createTask("Copywriting review", "review", {
      description: "Align microcopy with product voice standards.",
      tags: ["content"],
      assignee: "Priya",
      dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2).toISOString()
    })
  ];

  const done = [
    createTask("Set up CI pipeline", "done", {
      description: "Run linting and build on every pull request.",
      tags: ["devops"],
      assignee: "Jules"
    })
  ];

  return {
    columns: {
      backlog: { id: "backlog", title: "Backlog", taskIds: backlog },
      inProgress: { id: "inProgress", title: "In Progress", taskIds: inProgress },
      review: { id: "review", title: "Review", taskIds: review },
      done: { id: "done", title: "Done", taskIds: done }
    },
    tasks,
    columnOrder: ["backlog", "inProgress", "review", "done"]
  };
};

const reducer = (state: KanbanState, action: Action): KanbanState => {
  switch (action.type) {
    case "addTask": {
      const id = nanoid(10);
      const task: Task = {
        id,
        title: action.payload.title.trim(),
        description: action.payload.description?.trim(),
        columnId: action.payload.columnId,
        createdAt: new Date().toISOString(),
        dueDate: action.payload.dueDate,
        tags: action.payload.tags ?? [],
        assignee: action.payload.assignee
      };

      const column = state.columns[task.columnId];
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [id]: task
        },
        columns: {
          ...state.columns,
          [task.columnId]: {
            ...column,
            taskIds: [id, ...column.taskIds]
          }
        }
      };
    }
    case "updateTask": {
      const { id, updates } = action.payload;
      const current = state.tasks[id];
      if (!current) return state;

      const nextColumnId = updates.columnId ?? current.columnId;
      let newColumns = { ...state.columns };
      if (nextColumnId !== current.columnId) {
        const sourceColumn = state.columns[current.columnId];
        const destinationColumn = state.columns[nextColumnId];
        newColumns = {
          ...newColumns,
          [current.columnId]: {
            ...sourceColumn,
            taskIds: sourceColumn.taskIds.filter((taskId) => taskId !== id)
          },
          [nextColumnId]: {
            ...destinationColumn,
            taskIds: [id, ...destinationColumn.taskIds]
          }
        };
      }

      return {
        ...state,
        tasks: {
          ...state.tasks,
          [id]: {
            ...current,
            ...updates,
            columnId: nextColumnId
          }
        },
        columns: newColumns
      };
    }
    case "deleteTask": {
      const { id } = action.payload;
      const task = state.tasks[id];
      if (!task) return state;

      const { [id]: _, ...rest } = state.tasks;
      const column = state.columns[task.columnId];

      return {
        ...state,
        tasks: rest,
        columns: {
          ...state.columns,
          [task.columnId]: {
            ...column,
            taskIds: column.taskIds.filter((taskId) => taskId !== id)
          }
        }
      };
    }
    case "moveTask": {
      const { id, destinationColumnId, destinationIndex } = action.payload;
      const task = state.tasks[id];
      if (!task) return state;

      const sourceColumn = state.columns[task.columnId];
      const destinationColumn = state.columns[destinationColumnId];

      const newSourceTaskIds = sourceColumn.taskIds.filter(
        (taskId) => taskId !== id
      );

      const newDestinationTaskIds = [...destinationColumn.taskIds];
      newDestinationTaskIds.splice(destinationIndex, 0, id);

      return {
        ...state,
        tasks: {
          ...state.tasks,
          [id]: {
            ...task,
            columnId: destinationColumnId
          }
        },
        columns: {
          ...state.columns,
          [sourceColumn.id]: {
            ...sourceColumn,
            taskIds: newSourceTaskIds
          },
          [destinationColumn.id]: {
            ...destinationColumn,
            taskIds: newDestinationTaskIds
          }
        }
      };
    }
    case "reorderWithinColumn": {
      const { columnId, sourceIndex, destinationIndex } = action.payload;
      const column = state.columns[columnId];
      const reordered = [...column.taskIds];
      const [removed] = reordered.splice(sourceIndex, 1);
      reordered.splice(destinationIndex, 0, removed);
      return {
        ...state,
        columns: {
          ...state.columns,
          [columnId]: {
            ...column,
            taskIds: reordered
          }
        }
      };
    }
    default:
      return state;
  }
};

const useKanbanStore = create<KanbanStore>()(
  persist(
    (set) => ({
      ...seedState(),
      dispatch: (action) =>
        set((state) => {
          const next = reducer(state, action);
          return next;
        })
    }),
    {
      name: "flowspace-kanban",
      version: 1
    }
  )
);

export { useKanbanStore };
