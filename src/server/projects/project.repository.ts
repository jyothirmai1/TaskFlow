import "server-only";

import { prisma } from "@/src/lib/prisma";

export async function findProjectWithTasks(
  projectId: string,
  userId:string
) {
  return prisma.project.findUnique({
    where: {
      id: projectId,
      ownerId:userId
    },

    select: {
      id: true,
      name: true,
      description: true,
      status: true,

      tasks: {
        select: {
          id: true,
          title: true,
          description: true,
          priority: true,
          status: true,
          createdAt: true,
        },

        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });
}