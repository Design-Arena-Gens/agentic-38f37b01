"use client";

import { useMemo, useState } from "react";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
  DragUpdate,
  DragStart
} from "@hello-pangea/dnd";
import { motion } from "framer-motion";
import { useKanbanStore } from "./kanban-store";
import type { Column, ColumnId, Task } from "./kanban-types";
import KanbanColumn from "./column";
import TaskCard from "./task-card";
import NewTaskFab from "./new-task-fab";

const columnOrder: ColumnId[] = ["backlog", "inProgress", "review", "done"];

const Board = () => {
  const { columns, tasks, dispatch } = useKanbanStore((state) => ({
    columns: state.columns,
    tasks: state.tasks,
    dispatch: state.dispatch
  }));
  const [highlightColumn, setHighlightColumn] = useState<ColumnId | null>(null);

  const structuredColumns = useMemo(
    () =>
      columnOrder.map((columnId) => ({
        ...columns[columnId],
        tasks: columns[columnId].taskIds
          .map((taskId) => tasks[taskId])
          .filter(Boolean) as Task[]
      })) as Array<Column & { tasks: Task[] }>,
    [columns, tasks]
  );

  const stats = useMemo(() => {
    const total = Object.keys(tasks).length;
    const completion =
      total === 0 ? 0 : Math.round((columns.done.taskIds.length / total) * 100);
    return {
      total,
      completion,
      active: columns.inProgress.taskIds.length,
      review: columns.review.taskIds.length
    };
  }, [columns, tasks]);

  const handleDragEnd = (result: DropResult) => {
    setHighlightColumn(null);
    if (!result.destination) return;

    const { source, destination, draggableId } = result;
    const sourceColumnId = source.droppableId as ColumnId;
    const destinationColumnId = destination.droppableId as ColumnId;

    if (
      sourceColumnId === destinationColumnId &&
      source.index === destination.index
    ) {
      return;
    }

    if (sourceColumnId === destinationColumnId) {
      dispatch({
        type: "reorderWithinColumn",
        payload: {
          columnId: sourceColumnId,
          sourceIndex: source.index,
          destinationIndex: destination.index
        }
      });
      return;
    }

    dispatch({
      type: "moveTask",
      payload: {
        id: draggableId,
        destinationColumnId,
        destinationIndex: destination.index
      }
    });
  };

  const handleDragUpdate = (result: DragUpdate) => {
    const destination = result.destination?.droppableId as ColumnId | undefined;
    setHighlightColumn(destination ?? null);
  };

  return (
    <div className="flex h-full flex-col gap-6">
      <section className="grid gap-4 rounded-3xl border border-white/5 bg-gradient-to-br from-white/[0.05] to-transparent p-6 shadow-xl shadow-black/40 backdrop-blur-lg md:grid-cols-4">
        <div>
          <p className="text-sm text-white/50">Total Work Items</p>
          <p className="text-2xl font-semibold">{stats.total}</p>
        </div>
        <div>
          <p className="text-sm text-white/50">In Progress</p>
          <p className="text-2xl font-semibold">{stats.active}</p>
        </div>
        <div>
          <p className="text-sm text-white/50">Under Review</p>
          <p className="text-2xl font-semibold">{stats.review}</p>
        </div>
        <div>
          <p className="text-sm text-white/50">Completion</p>
          <p className="text-2xl font-semibold">{stats.completion}%</p>
        </div>
      </section>

      <DragDropContext
        onDragEnd={handleDragEnd}
        onDragUpdate={handleDragUpdate}
        onDragStart={(start: DragStart) =>
          setHighlightColumn(start.source.droppableId as ColumnId)
        }
      >
        <div className="relative flex flex-1 flex-col overflow-hidden">
          <div className="grid flex-1 gap-4 lg:grid-cols-4 md:grid-cols-2">
            {structuredColumns.map((column) => (
              <Droppable
                droppableId={column.id}
                key={column.id}
                direction="vertical"
              >
                {(provided, snapshot) => (
                  <motion.div
                    layout
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="flex flex-col rounded-3xl border border-white/[0.05] bg-white/[0.03] p-4 shadow-[0_16px_40px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl"
                    animate={{
                      borderColor:
                        highlightColumn === column.id || snapshot.isDraggingOver
                          ? "rgba(59, 130, 246, 0.55)"
                          : "rgba(255,255,255,0.05)",
                      backgroundColor: snapshot.isDraggingOver
                        ? "rgba(30, 64, 175, 0.25)"
                        : "rgba(255,255,255,0.04)"
                    }}
                    transition={{ duration: 0.2 }}
                  >
                    <KanbanColumn
                      column={column}
                      isActive={
                        highlightColumn === column.id || snapshot.isDraggingOver
                      }
                    >
                      {column.tasks.map((task, index) => (
                        <Draggable key={task.id} draggableId={task.id} index={index}>
                          {(dragProvided, dragSnapshot) => (
                            <TaskCard
                              ref={dragProvided.innerRef}
                              {...dragProvided.draggableProps}
                              {...dragProvided.dragHandleProps}
                              task={task}
                              isDragging={dragSnapshot.isDragging}
                            />
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </KanbanColumn>
                  </motion.div>
                )}
              </Droppable>
            ))}
          </div>
        </div>
      </DragDropContext>
      <NewTaskFab />
    </div>
  );
};

export default Board;
