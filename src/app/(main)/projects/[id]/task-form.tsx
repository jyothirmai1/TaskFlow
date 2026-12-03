"use client";

import { useActionState, useEffect, useRef } from "react";
import { createTask } from "./actions";
import { useToast } from "@/src/components/ui/toast-provider";
import type { TaskFormState } from "@/src/types/task";

const initialState: TaskFormState = {};

export function TaskForm({ projectId }: { projectId: string }) {
  const action = createTask.bind(null, projectId);
  const formRef = useRef<HTMLFormElement>(null);
  const { showToast } = useToast();

  const [state, formAction, isPending] = useActionState(
    async (previousState: TaskFormState, formData: FormData) => {
      const result = await action(previousState, formData);

      if (result.message === "Task created successfully!") {
        return { ...result, resetForm: true };
      }

      return result;
    },
    initialState,
  );

  useEffect(() => {
    if (state.resetForm) {
      formRef.current?.reset();
      showToast("Task created successfully!", "success");
    } else if (state.message) {
      showToast(state.message, "error");
    }
  }, [state.resetForm, state.message, showToast]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="space-y-5 text-sm text-slate-600"
    >
      <div>
        <label htmlFor="title" className="text-sm font-semibold text-slate-700">
          Task Title
        </label>

        <input
          id="title"
          name="title"
          required
          minLength={3}
          maxLength={120}
          aria-invalid={!!state.errors?.title?.length}
          aria-describedby={
            state.errors?.title?.length ? "title-error" : undefined
          }
          className="mt-2 block w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700 placeholder:text-slate-400"
          placeholder="Enter task title"
        />

        {state.errors?.title?.length ? (
          <div id="title-error" aria-live="polite">
            {state.errors.title.map((error, index) => (
              <p key={index} className="mt-2 text-sm font-medium text-red-600">
                {error}
              </p>
            ))}
          </div>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="description"
          className="text-sm font-semibold text-slate-700"
        >
          Description
        </label>

        <textarea
          id="description"
          name="description"
          maxLength={500}
          className="mt-2 block w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700 placeholder:text-slate-400"
          placeholder="Describe the task"
        />
      </div>

      <div>
        <label
          htmlFor="priority"
          className="text-sm font-semibold text-slate-700"
        >
          Priority
        </label>

        <select
          id="priority"
          name="priority"
          defaultValue="LOW"
          className="mt-2 block w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
        >
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
        </select>
      </div>

      <button
        type="submit"
        disabled={isPending}
        aria-busy={isPending}
        className={`mr-5 rounded-md bg-linear-to-r from-slate-500 to-slate-800 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:from-slate-600 hover:to-slate-900 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-700 ${
          isPending ? "cursor-not-allowed opacity-50" : "cursor-pointer"
        }`}
      >
        {isPending ? "Adding..." : "Add Task"}
      </button>
    </form>
  );
}
