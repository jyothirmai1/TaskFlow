
import ProjectForm from "@/src/components/projects/project-form";
import { createProject } from "@/src/app/(main)/projects/actions";

export const metadata = {
  title: "Create Project",
};

export default function NewProjectPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 border-b border-slate-200 pb-6">
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">
            Create New Project
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Start a new project and organize your tasks in one place.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <ProjectForm
            action={createProject}
            buttonText="Create Project"
            pendingText="Creating project..."
            redirectTo="/projects"
          />
        </div>
      </div>
    </main>
  );
}
