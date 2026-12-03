"use client";
import { useActionState, useState, useEffect } from "react";
import type { ProjectFormState } from "@/src/app/(main)/projects/actions";
import { useRouter } from "next/navigation";
import { useToast } from "@/src/components/ui/toast-provider";

type ProjectAction = (
  state: ProjectFormState,
  formdata: FormData,
) => Promise<ProjectFormState>;

type Props = {
  action: ProjectAction;
  initialValues?: {
    name?: string;
    description?: string;
  };
  buttonText?: string;
  pendingText?: string;
  redirectTo?: string;
};

export default function ProjectForm({
  action,
  initialValues,
  buttonText = "Create",
  pendingText = "Saving...",
  redirectTo,
}: Props) {
  const [state, formAction, isPending] = useActionState(action, {
    values: initialValues,
    errors: undefined,
    message: undefined,
  });

  const [name, setName] = useState(initialValues?.name ?? "");
  const [description, setDescription] = useState(
    initialValues?.description ?? "",
  );
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const router = useRouter();
  const { showToast } = useToast();

  useEffect(() => {
    if (isPending || !hasSubmitted) return;

    if (state.message?.toLowerCase().includes("success")) {
      showToast(state.message, "success");

      const timer = setTimeout(() => {
        if (redirectTo) {
          router.replace(redirectTo);
        }

        setHasSubmitted(false);
      }, 2000);

      return () => clearTimeout(timer);
    }

    if (state.errors || state.message) {
      setName(state.values?.name ?? name);
      setDescription(state.values?.description ?? description);

      if (state.message) {
        showToast(state.message, "error");
      }

      setHasSubmitted(false);
    }
  }, [
    isPending,
    hasSubmitted,
    state.message,
    state.errors,
    state.values,
    redirectTo,
    router,
    showToast,
    name,
    description,
  ]);

  return (
    <form
      action={async (formData) => {
        setHasSubmitted(true);
        await formAction(formData);
      }}
      className="space-y-4 text-base text-slate-500"
    >
      <div>
        <label htmlFor="name" className="font-medium text-slate-700">
          Project name
        </label>
        <input
          id="name"
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={!!state.errors?.name?.length}
          aria-describedby={
            state.errors?.name?.length ? "name-error" : undefined
          }
          className="mt-2 block w-full rounded-lg border border-slate-300 p-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
          required
        />

        {state.errors?.name?.length ? (
          <div id="name-error" aria-live="polite">
            {state.errors.name.map((error, index) => (
              <p key={index} className="text-sm text-red-600">
                {error}
              </p>
            ))}
          </div>
        ) : null}
      </div>

      <div>
        <label htmlFor="description" className="font-medium text-slate-700">
          Description
        </label>

        <textarea
          id="description"
          name="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          aria-invalid={!!state.errors?.description?.length}
          aria-describedby={
            state.errors?.description?.length ? "description-error" : undefined
          }
          rows={4}
          className="mt-2 block w-full rounded-lg border border-slate-300 p-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700"
        />

        {state.errors?.description?.length ? (
          <div id="description-error" aria-live="polite">
            {state.errors.description.map((error, index) => (
              <p key={index} className="text-sm text-red-600">
                {error}
              </p>
            ))}
          </div>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={isPending}
        aria-busy={isPending}
        className={`rounded dashboard-colour-lt px-4 py-2 text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-700 ${
          isPending ? "cursor-not-allowed opacity-50" : "cursor-pointer"
        }`}
      >
        {isPending ? pendingText : buttonText}
      </button>
    </form>
  );
}
