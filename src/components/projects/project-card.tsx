
"use client";

import Link from "next/link";
import { deleteProject } from "@/src/app/(main)/projects/actions";
import { useFormStatus } from "react-dom";
import { useToast } from "@/src/components/ui/toast-provider";

function DeleteButton({ name }: { name: string }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-label={`Delete ${name} project`}
      className={`rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition-colors
        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400
         hover:bg-red-100 ${
        pending
          ? "cursor-not-allowed opacity-50"
          : "cursor-pointer"
      }`}
    >
      {pending ? "Deleting..." : "Delete"}
    </button>
  );
}

type ProjectCardProps = {
  id: string;
  name: string;
  description: string | null;
  status: string;
};

export default function ProjectCard({
  id,
  name,
  description,
  status,
}: ProjectCardProps) {

  const { showToast } = useToast();
  const statusStyles =
    status === "ACTIVE"
      ? "bg-green-50 text-green-700 ring-green-200"
      : status === "COMPLETED"
        ? "bg-blue-50 text-blue-700 ring-blue-200"
        : "bg-slate-100 text-slate-600 ring-slate-200";

  const handleDelete = async (formData: FormData) => {
  try {
    const result = await deleteProject(id, formData);

    if (result.success) {
      showToast(result.message, "success");
    } else {
      showToast(result.message, "error");
    }
  } catch {
    showToast("Unable to delete project. Please try again.", "error");
  }
};

  return (
    <div className="mb-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:border-slate-300 hover:shadow-md">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <h3 className="wrap-break-word text-lg font-bold tracking-tight text-slate-800">
            {name}
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {description || "No description provided."}
          </p>

          <span
            className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${statusStyles}`}
          >
            {status.replace("_", " ")}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/projects/${id}`}
            className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400"
          >
            View Tasks
          </Link>

          <Link
            href={`/projects/${id}/edit`}
            className="rounded-lg bg-slate-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400"
          >
            Edit
          </Link>

          <form
            action={handleDelete}
            onSubmit={(event) => {
              if (!confirm(`Are you sure you want to delete "${name}"?`)) {
                event.preventDefault();
              }
            }}
          >
            <DeleteButton name={name} />
          </form>
        </div>
      </div>
    </div>
  );
}
