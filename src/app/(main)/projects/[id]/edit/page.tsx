
import { notFound } from "next/navigation";
import { prisma } from "@/src/lib/prisma";
import { requireUser } from "@/src/lib/auth/require-user";
import ProjectForm from "@/src/components/projects/project-form";
import { updateProject } from "@/src/app/(main)/projects/actions";
import { Suspense } from "react";

type Props = {
  params: Promise<{ id: string }>;
};

export default function EditProjectPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <p className="text-sm font-medium text-slate-500">
              Loading project...
            </p>
          </div>
        </main>
      }
    >
      <EditProjectPageContent params={params} />
    </Suspense>
  );
}

async function EditProjectPageContent({ params }: Props) {
  const user = await requireUser();

  const { id } = await params;

  const project = await prisma.project.findFirst({
    where: {
      id,
      ownerId: user.id,
    },
  });

  if (!project) {
    notFound();
  }

  const updateAction = updateProject.bind(null, project.id);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 border-b border-slate-200 pb-6">
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">
            Edit Project
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Update your project details and keep everything organized.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <ProjectForm
            action={updateAction}
            initialValues={{
              name: project.name,
              description: project.description ?? "",
            }}
            buttonText="Update"
            pendingText="Saving changes..."
            redirectTo="/projects"
          />
        </div>
      </div>
    </main>
  );
}
