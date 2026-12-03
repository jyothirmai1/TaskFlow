export const instant = false;
import { notFound } from "next/navigation";
import { TaskBoard } from "./task-board";

import { TaskForm } from "./task-form";
import { getProjectBoard } from "@/src/server/projects/project.service";
import { Suspense } from "react";
import { Card, CardHeader } from "@/components/ui/card";
import { requireUser } from "@/src/lib/auth/require-user";
import Loader from "@/src/components/ui/loader";

export default async function ProjectDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();

  const { id } = await params;

  const project = await getProjectBoard(id, user.id);

  if (!project) {
    notFound();
  }
  const initialTasks = project.tasks.map((task) => ({
    id: task.id,
    title: task.title,
    description: task.description ?? "",
    priority: task.priority,
    status: task.status,
  }));

  return (
    <main className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-3 border-b border-slate-200 pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-800 sm:text-4xl">
          {project.name}
        </h1>

        <p className="max-w-3xl text-sm leading-7 text-slate-500">
          {project.description || "No description provided."}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:border-slate-300 hover:shadow-md">
          <p className="text-sm font-medium text-slate-500">Total Tasks</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-800">
            {project.taskCounts.total}
          </h2>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:border-slate-300 hover:shadow-md">
          <p className="text-sm font-medium text-slate-500">To Do</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-800">
            {project.taskCounts.todo}
          </h2>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:border-slate-300 hover:shadow-md">
          <p className="text-sm font-medium text-slate-500">In Progress</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-800">
            {project.taskCounts.inProgress}
          </h2>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:border-slate-300 hover:shadow-md">
          <p className="text-sm font-medium text-slate-500">Done</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-800">
            {project.taskCounts.done}
          </h2>
        </div>
      </div>

      <section>
        <Card
          size="default"
          className="w-full rounded-xl border border-slate-200 bg-white p-6 shadow-sm md:p-8"
        >
          <CardHeader className="px-0 text-xl font-bold tracking-tight text-slate-800">
            Create a New Task
          </CardHeader>
          <Suspense fallback={<Loader message="loading"/>}>
            <TaskForm projectId={project.id} />
          </Suspense>
        </Card>
      </section>

      <section>
        <h2 className="mb-5 flex items-center gap-3 text-2xl font-bold tracking-tight text-slate-800">
          Tasks
          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-600">
            {project.tasks.length}
          </span>
        </h2>

        {project.tasks.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center text-sm font-medium text-slate-500">
            No tasks yet. Create your first task!
          </p>
        ) : (
            <section>
              <TaskBoard projectId={project.id} initialTasks={initialTasks} />
            </section>
        
        )}
      </section>
    </main>
  );
}
