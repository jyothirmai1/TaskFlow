
import { prisma } from "@/src/lib/prisma";
import { requireUser } from "@/src/lib/auth/require-user";
import Link from "next/link";
import ProjectFilters from "./project-filters";
import ProjectPagination from "./project-pagination";
import ProjectCard from "@/src/components/projects/project-card";

type Props = {
  searchParams: Promise<{
    search?: string;
    status?: string;
    page?: string;
    sort?: string;
  }>;
};

export default async function ProjectsContent({ searchParams }: Props) {
  const user = await requireUser();
  const { search, status, page, sort } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);
  const pageSize = 5;
  const validStatuses = ["ACTIVE", "COMPLETED", "ARCHIVED"] as const;

  const selectedStatus = validStatuses.find((item) => item === status);

  const where = {
    ownerId: user.id,

    ...(search
      ? {
          name: {
            contains: search,
            mode: "insensitive" as const,
          },
        }
      : {}),

    ...(selectedStatus
      ? {
          status: selectedStatus,
        }
      : {}),
  };

  const totalProjects = await prisma.project.count({ where });

  const allProjectsCount = await prisma.project.count({
    where: {
      ownerId: user.id,
    },
  });

  const totalPages = Math.ceil(totalProjects / pageSize);
  const safePage = Math.min(currentPage, Math.max(totalPages, 1));

  const sortOptions = {
    newest: { createdAt: "desc" },
    oldest: { createdAt: "asc" },
    "name-asc": { name: "asc" },
    "name-desc": { name: "desc" },
  } as const;

  const orderBy =
    sortOptions[sort as keyof typeof sortOptions] ?? sortOptions.newest;

  const projects = await prisma.project.findMany({
    where,
    orderBy,
    skip: (safePage - 1) * pageSize,
    take: pageSize,
  });

  return (
    <main className="min-h-screen space-y-8 bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">
            My Projects
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage and track all your projects in one place.
          </p>
        </div>

        <Link
          href="/projects/new"
          className="inline-flex items-center justify-center rounded-lg bg-linear-to-r from-slate-500 to-slate-800 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:from-slate-600 hover:to-slate-900 hover:shadow-md
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400"
        >
          + Create Project
        </Link>
      </div>

      <section className="space-y-5">
        <ProjectFilters />

        {projects.length !== 0 ? (
          <div className="space-y-4">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                id={project.id}
                name={project.name}
                description={project.description}
                status={project.status}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-sm">
            {allProjectsCount === 0 ? (
              <>
                <p className="text-lg font-bold text-slate-800">
                  You haven't created any projects yet.
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  Create your first project to get started.
                </p>

                <Link
                  href="/projects/new"
                  className="mt-5 inline-flex rounded-lg bg-linear-to-r from-slate-500 to-slate-800 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:from-slate-600 hover:to-slate-900 hover:shadow-md"
                >
                  Create Project
                </Link>
              </>
            ) : (
              <>
                <p className="text-lg font-bold text-slate-800">
                  No matching projects found.
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  Try changing your search or status filter.
                </p>
              </>
            )}
          </div>
        )}

        <div className="space-y-3">
          <ProjectPagination
            currentPage={safePage}
            totalPages={totalPages}
          />

          <p className="text-sm font-medium text-slate-500">
            Showing {projects.length} of {totalProjects} projects
          </p>
        </div>
      </section>
    </main>
  );
}
