import { requireUser } from "@/src/lib/auth/require-user";
import Link from "next/link";
import {
  getDashboardStats,
  getRecentProjects,
  getDashboardTaskStats,
} from "./dashboard-stats";

type DashboardDataProps = {
  userId: string;
};

export default async function DashboardData({userId}:DashboardDataProps) {
  const [stats, recentProjects, taskStats] = await Promise.all([
    getDashboardStats(userId),
    getRecentProjects(userId),
    getDashboardTaskStats(userId),
  ]);

  return (
    <div className="mt-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mt-6">
        <div className="rounded-xl border border-slate-700 bg-linear-to-r from-slate-500 to-slate-800 p-5 text-white shadow-sm transition-all duration-200 hover:shadow-md">
          <h3>Total Projects</h3>
          <p className="text-2xl font-bold">{stats.totalProjects}</p>
        </div>

        <div className="rounded-xl border border-slate-700 bg-linear-to-r from-slate-500 to-slate-800 p-5 text-white shadow-sm transition-all duration-200 hover:shadow-md">
          <h3>Active Projects</h3>
          <p className="text-2xl font-bold">{stats.activeProjects}</p>
        </div>

        <div className="rounded-xl border border-slate-700 bg-linear-to-r from-slate-500 to-slate-800 p-5 text-white shadow-sm transition-all duration-200 hover:shadow-md">
          <h3>Completed Projects</h3>
          <p className="text-2xl font-bold">{stats.completedProjects}</p>
        </div>
      </div>
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold tracking-tight text-slate-800">
            Recent Projects
          </h2>

          <div className="flex gap-2">
            <Link
              href="/projects"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400"
            >
              View All
            </Link>

            <Link
              href="/projects/new"
              className="rounded-lg bg-linear-to-r from-slate-500 to-slate-800 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:from-slate-600 hover:to-slate-900 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400"
            >
              Create Project
            </Link>
          </div>
        </div>
        {recentProjects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm">
            <p className="text-lg font-bold text-slate-800">No projects yet!</p>
            <p className="mt-2 text-sm text-slate-500">
              Create your first project to get started.
            </p>
            <Link
              href="/projects/new"
              className="mt-4 inline-block rounded-lg px-4 py-2 dashboard-colour-mn text-white"
            >
              Create Your First Project
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {recentProjects.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="block rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:border-slate-300 hover:shadow-md"
              >
                <div className="flex justify-between">
                  <h3 className="text-base font-bold text-slate-800">
                    {project.name}
                  </h3>
                  <span
                    className="text-[11px] font-bold text-white px-2 py-1 rounded-lg"
                    style={{
                      backgroundColor:
                        project.status === "ACTIVE"
                          ? "#009E60"
                          : project.status === "COMPLETED"
                            ? "#6495ED"
                            : "#6B7280",
                    }}
                  >
                    {project.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
      <div className="mt-8">
        <h2 className="mb-4 text-xl font-bold tracking-tight text-slate-800">
          Task Statistics
        </h2>
        {taskStats.totalTasks === 0 && (
          <p className="mb-4 text-sm text-slate-500">
            No tasks yet. Create a task inside one of your projects to see your
            statistics here.
          </p>
        )}

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-700 bg-linear-to-r from-slate-500 to-slate-800 p-5 text-white shadow-sm transition-all duration-200 hover:shadow-md">
            <h3>Total Tasks</h3>
            <p className="text-2xl font-bold">{taskStats.totalTasks}</p>
          </div>

          <div className="rounded-xl border border-slate-700 bg-linear-to-r from-slate-500 to-slate-800 p-5 text-white shadow-sm transition-all duration-200 hover:shadow-md">
            <h3>To Do</h3>
            <p className="text-2xl font-bold">{taskStats.todoTasks}</p>
          </div>

          <div className="rounded-xl border border-slate-700 bg-linear-to-r from-slate-500 to-slate-800 p-5 text-white shadow-sm transition-all duration-200 hover:shadow-md">
            <h3>In Progress</h3>
            <p className="text-2xl font-bold">{taskStats.inProgressTasks}</p>
          </div>

          <div className="rounded-xl border border-slate-700 bg-linear-to-r from-slate-500 to-slate-800 p-5 text-white shadow-sm transition-all duration-200 hover:shadow-md">
            <h3>Completed</h3>
            <p className="text-2xl font-bold">{taskStats.doneTasks}</p>
          </div>
        </div>
      </div>
      <div className="mt-8">
        <h2 className="mb-4 text-xl font-bold tracking-tight text-slate-800">
          Overall Task Progress
        </h2>
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:border-slate-300 hover:shadow-md">
          {taskStats.totalTasks === 0 ? (
            <p className="text-sm text-slate-500">
              No task progress to display yet. Create tasks inside your projects
              to track completion.
            </p>
          ) : (
            <>
              <div className="mb-2 flex justify-between">
                <span>Task Completion</span>
                <span className="font-bold">
                  {taskStats.doneTasks} / {taskStats.totalTasks} tasks (
                  {taskStats.completionPercentage}%)
                </span>
              </div>

              <div
                role="progressbar"
                aria-label="Overall task completion"
                aria-valuenow={taskStats.completionPercentage}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-3 w-full overflow-hidden rounded-full bg-slate-200"
              >
                <div
                  className="h-3 rounded-full bg-linear-to-r from-slate-500 to-slate-800 transition-all duration-300"
                  style={{
                    width: `${taskStats.completionPercentage}%`,
                  }}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
