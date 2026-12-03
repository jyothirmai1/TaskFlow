"use client";

import { useEffect, useState, useMemo, useActionState } from "react";
import { DragDropProvider, useDraggable, useDroppable } from "@dnd-kit/react";

import { updateTaskStatus, deleteTask, updateTask } from "./actions";
import { useFormStatus } from "react-dom";
import { useToast } from "@/src/components/ui/toast-provider";

type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";

type TaskPriority = "LOW" | "MEDIUM" | "HIGH";

type BoardTask = {
  id: string;
  title: string;
  description: string | null;
  priority: TaskPriority;
  status: TaskStatus;
};

const COLUMNS: {
  id: TaskStatus;
  title: string;
}[] = [
  { id: "TODO", title: "To Do" },
  { id: "IN_PROGRESS", title: "In Progress" },
  { id: "DONE", title: "Done" },
];

function TaskDeleteButton({ title }: { title: string }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      aria-label={`Delete ${title} task`}
      disabled={pending}
      className="rounded-md bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50
      focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-700"
    >
      {pending ? "Deleting..." : "Delete"}
    </button>
  );
}

// Individual draggable task card
function TaskCard({
  task,
  projectId,
  disabled,
  onStatusChange,
}: {
  task: BoardTask;
  projectId: string;
  disabled: boolean;
  onStatusChange: (taskId: string, status: TaskStatus) => Promise<void>;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const { showToast } = useToast();

  const action = updateTask.bind(null, projectId, task.id);

  const [state, formAction, isPending] = useActionState(action, {});

  useEffect(() => {
    if (!state.message) return;

    if (state.message === "Task updated successfully!") {
      showToast(state.message, "success");

      const timer = setTimeout(() => {
        setIsEditing(false);
      }, 500);

      return () => clearTimeout(timer);
    }

    showToast(state.message, "error");
  }, [state, showToast]);

  async function handleDelete(formData: FormData) {
    try {
      const result = await deleteTask(projectId, task.id, formData);

      if (result.success) {
        showToast(result.message, "success");
      } else {
        showToast(result.message, "error");
      }
    } catch {
      showToast("Unable to delete task. Please try again.", "error");
    }
  }

  const { ref, isDragging } = useDraggable({
    id: `task:${task.id}`,
    type: "task",
    disabled,
  });

  return (
    <article
      ref={ref}
      className={`rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-200 hover:border-slate-300 hover:shadow-md
        ${isDragging ? "opacity-50" : ""}
      `}
    >
      {isEditing ? (
        <form action={formAction} className="space-y-3">
          <div>
            <label htmlFor={`title-${task.id}`}>Task title</label>
            <input
              id={`title-${task.id}`}
              name="title"
              defaultValue={task.title}
              required
              minLength={3}
              maxLength={120}
              aria-invalid={!!state.errors?.title?.length}
              aria-describedby={
                state.errors?.title?.length
                  ? `title-error-${task.id}`
                  : undefined
              }
              className="mt-1 w-full rounded border p-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
            />

            {state.errors?.title?.length ? (
              <div id={`title-error-${task.id}`} aria-live="polite">
                {state.errors.title.map((error, index) => (
                  <p key={index} className="text-sm text-red-500">
                    {error}
                  </p>
                ))}
              </div>
            ) : null}
          </div>

          <div>
            <label htmlFor={`description-${task.id}`}>Description</label>
            <textarea
              id={`description-${task.id}`}
              name="description"
              defaultValue={task.description ?? ""}
              maxLength={500}
              className="mt-1 w-full rounded border p-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
            />
          </div>

          <div>
            <label htmlFor={`priority-${task.id}`}>Priority</label>
            <select
              id={`priority-${task.id}`}
              name="priority"
              defaultValue={task.priority}
              className="mt-1 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 outline-none transition-colors focus:border-blue-400 focus:ring-2 focus:ring-blue-100
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-linear-to-r from-slate-500 to-slate-800 px-5 py-2 text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-700"
            >
              {isPending ? "Saving..." : "Save"}
            </button>

            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="rounded-lg border px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-700"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <h3 className="text-base font-semibold text-slate-700 wrap-break-word">
            {task.title}
          </h3>

          <p className="mt-1 text-base text-gray-500 wrap-break-word">
            {task.description || "No description provided."}
          </p>
        </>
      )}
      {!isEditing && (
        <span
          className={`mt-2 inline-block rounded-full px-3 py-
            441 text-xs font-semibold ${
              task.priority === "HIGH"
                ? "bg-red-100 text-red-700"
                : task.priority === "MEDIUM"
                  ? "bg-yellow-100 text-yellow-700"
                  : "bg-green-100 text-green-700"
            }`}
        >
          {task.priority.charAt(0) + task.priority.slice(1).toLowerCase()}{" "}
          Priority
        </span>
      )}

      {!isEditing && (
        <>
          {/* Accessible alternative to dragging */}
          <select
            aria-label={`Change status for ${task.title}`}
            value={task.status}
            disabled={disabled}
            onChange={(event) => {
              void onStatusChange(task.id, event.target.value as TaskStatus);
            }}
            className="mt-3 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 outline-none transition-colors focus:border-slate-400 focus:ring-2 focus:ring-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {COLUMNS.map((column) => (
              <option key={column.id} value={column.id}>
                {column.title}
              </option>
            ))}
          </select>

          <div className="mt-4 flex items-center justify-end gap-2">
            <button
              type="button"
              aria-label={`Edit ${task.title} task`}
              disabled={disabled}
              onClick={() => setIsEditing(true)}
              className="rounded-md bg-blue-50 px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50 
              focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-700"
            >
              Edit
            </button>

            <form
              action={handleDelete}
              onSubmit={(event) => {
                const confirmed = confirm(
                  `Are you sure you want to delete "${task.title}"?`,
                );

                if (!confirmed) {
                  event.preventDefault();
                }
              }}
            >
              <TaskDeleteButton title={task.title} />
            </form>
          </div>
        </>
      )}
    </article>
  );
}

// Individual Kanban column
function TaskColumn({
  status,
  title,
  tasks,
  projectId,
  disabled,
  onStatusChange,
}: {
  status: TaskStatus;
  title: string;
  tasks: BoardTask[];
  projectId: string;
  disabled: boolean;
  onStatusChange: (taskId: string, status: TaskStatus) => Promise<void>;
}) {
  const { ref, isDropTarget } = useDroppable({
    id: `status:${status}`,
    accept: "task",
  });

  return (
    <section
      ref={ref}
      className={`min-h-72 rounded-xl border border-slate-200 p-4 shadow-sm transition-all duration-200 hover:shadow-md
        ${isDropTarget ? "border-blue-400 bg-blue-50" : "bg-slate-50"}
      `}
    >
      <div className="mb-5 flex items-center justify-between border-b border-slate-200 pb-3">
        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-700">
          {title.replace("_", " ")}
        </h2>
        <span className="min-w-8 rounded-full bg-white px-3 py-1 text-center text-xs font-bold text-slate-600 shadow-sm">
          {tasks.length}
        </span>
      </div>

      <div className="space-y-4">
        {tasks.length === 0 && (
          <p className="rounded-lg border border-dashed border-slate-300 bg-white py-8 text-center text-sm text-slate-400">
            No tasks here yet.
          </p>
        )}

        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            projectId={projectId}
            disabled={disabled}
            onStatusChange={onStatusChange}
          />
        ))}
      </div>
    </section>
  );
}

export function TaskBoard({
  projectId,
  initialTasks,
}: {
  projectId: string;
  initialTasks: BoardTask[];
}) {
  const [tasks, setTasks] = useState(initialTasks);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState("ALL");
  const { showToast } = useToast();

  const taskStats = useMemo(() => {
    return {
      totalTasks: tasks.length,
      todoTasks: tasks.filter((task) => task.status === "TODO").length,
      inProgressTasks: tasks.filter((task) => task.status === "IN_PROGRESS")
        .length,
      completedTasks: tasks.filter((task) => task.status === "DONE").length,
    };
  }, [tasks]);

  const completionPercentage =
    taskStats.totalTasks === 0
      ? 0
      : Math.round((taskStats.completedTasks / taskStats.totalTasks) * 100);

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "ALL" || task.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  useEffect(() => {
    setTasks(initialTasks);
  }, [initialTasks]);

  async function changeTaskStatus(taskId: string, nextStatus: TaskStatus) {
    const previousTasks = tasks;
    const task = tasks.find((item) => item.id === taskId);

    if (!task || task.status === nextStatus || saving) {
      return;
    }

    // Update UI immediately
    setTasks((current) =>
      current.map((item) =>
        item.id === taskId ? { ...item, status: nextStatus } : item,
      ),
    );

    setSaving(true);

    try {
      const result = await updateTaskStatus(projectId, taskId, nextStatus);

      if (!result.success) {
        throw new Error(result.message);
      }

      const statusLabels: Record<TaskStatus, string> = {
        TODO: "To Do",
        IN_PROGRESS: "In Progress",
        DONE: "Done",
      };

      showToast(`Task moved to ${statusLabels[nextStatus]}!`, "success");
    } catch {
      // Roll back if the server update fails
      setTasks(previousTasks);

      showToast("Could not update task status. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="space-y-3">
      {/* Task Completion Progress */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:border-slate-300 hover:shadow-md">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-semibold text-slate-700">Task Completion</h3>

          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-slate-700">
            {completionPercentage}%
          </span>
        </div>

        <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-linear-to-r from-slate-500 to-slate-800 transition-all duration-300"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>

        <p className="mt-3 text-sm text-slate-500">
          {taskStats.completedTasks} of {taskStats.totalTasks} tasks completed
        </p>
      </div>

      {saving && (
        <p
          className="inline-flex items-center rounded-md bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700"
          aria-live="polite"
        >
          Updating task status...
        </p>
      )}

      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center">
        {/* Search tasks */}
        <input
          type="text"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm outline-none transition-all placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-100 sm:flex-1"
        />

        {/* Filter by status */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm outline-none transition-all focus:border-slate-400 focus:ring-2 focus:ring-slate-100 sm:w-48"
        >
          <option value="ALL">All Tasks</option>
          <option value="TODO">To Do</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="DONE">Done</option>
        </select>
      </div>

      {tasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-sm">
          <div className="mb-4 text-4xl">📋</div>

          <h3 className="text-lg font-bold text-slate-800">No tasks yet</h3>

          <p className="mt-2 text-sm text-slate-500">
            Add your first task to start organizing this project.
          </p>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-sm">
          <div className="mb-4 text-4xl">🔍</div>

          <h3 className="text-lg font-bold text-slate-800">
            No matching tasks found
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Try changing your search or status filter.
          </p>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setStatusFilter("ALL");
            }}
            className="mt-5 rounded-lg bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-700"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <DragDropProvider
          onDragEnd={(event) => {
            if (event.canceled) return;

            const { source, target } = event.operation;

            if (!source || !target) return;

            const sourceId = String(source.id);
            const targetId = String(target.id);

            if (!sourceId.startsWith("task:")) return;
            if (!targetId.startsWith("status:")) return;

            const taskId = sourceId.slice("task:".length);
            const statusId = targetId.slice("status:".length);

            const nextStatus = COLUMNS.find(
              (column) => column.id === statusId,
            )?.id;

            if (!nextStatus) return;

            void changeTaskStatus(taskId, nextStatus);
          }}
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {COLUMNS.map((column) => (
              <TaskColumn
                key={column.id}
                status={column.id}
                title={column.title}
                tasks={filteredTasks.filter(
                  (task) => task.status === column.id,
                )}
                projectId={projectId}
                disabled={saving}
                onStatusChange={changeTaskStatus}
              />
            ))}
          </div>
        </DragDropProvider>
      )}
    </div>
  );
}
