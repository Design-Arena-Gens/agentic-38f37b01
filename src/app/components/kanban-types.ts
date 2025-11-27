export type ColumnId = "backlog" | "inProgress" | "review" | "done";

export interface Task {
  id: string;
  title: string;
  description?: string;
  columnId: ColumnId;
  createdAt: string;
  dueDate?: string;
  tags: string[];
  assignee?: string;
}

export interface Column {
  id: ColumnId;
  title: string;
  taskIds: string[];
}

export interface KanbanState {
  columns: Record<ColumnId, Column>;
  tasks: Record<string, Task>;
  columnOrder: ColumnId[];
}
