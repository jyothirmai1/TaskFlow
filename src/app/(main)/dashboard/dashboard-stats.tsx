import "server-only";
import { prisma } from "@/src/lib/prisma";

export async function getDashboardStats(userId: string) {
  const [totalProjects, activeProjects, completedProjects] =
    await Promise.all([
      prisma.project.count({
        where: { ownerId: userId },
      }),

      prisma.project.count({
        where: {
          ownerId: userId,
          status: "ACTIVE",
        },
      }),

      prisma.project.count({
        where: {
          ownerId: userId,
          status: "COMPLETED",
        },
      }),
    ]);

  return {
    totalProjects,
    activeProjects,
    completedProjects,
  };
}

export async function getRecentProjects(userId: string) {
  return prisma.project.findMany({
    where: {
      ownerId: userId,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 3,
    select: {
      id: true,
      name: true,
      status: true,
      createdAt: true,
    },
  });
}

export async function getDashboardTaskStats(userId: string) {
  const taskGroups = await prisma.task.groupBy({
    by: ["status"],
    where: {
      project: {
        is: { ownerId: userId },
      },
    },
    _count: {
      _all: true,
    },
  });

  const totalTasks = taskGroups.reduce(
    (total, group) => total + group._count._all,
    0
  );

  const todoTasks =
    taskGroups.find((group) => group.status === "TODO")?._count._all ?? 0;

  const inProgressTasks =
    taskGroups.find((group) => group.status === "IN_PROGRESS")?._count._all ?? 0;

  const doneTasks =
    taskGroups.find((group) => group.status === "DONE")?._count._all ?? 0;

  const completionPercentage =
    totalTasks === 0
      ? 0
      : Math.round((doneTasks / totalTasks) * 100);

  return {
    totalTasks,
    todoTasks,
    inProgressTasks,
    doneTasks,
    completionPercentage,
  };
}
