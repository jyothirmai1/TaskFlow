import "server-only";

import { prisma } from "@/src/lib/prisma";

import type { TaskStatus } from "@/src/types/task";

export async function updateTaskStatusInDatabase(
  projectId: string,
  taskId: string,
  userId:string,
  status: TaskStatus
) {
  return prisma.task.updateMany({
    where: {
      id: taskId,
      projectId,

    project:{
     is:{
      ownerId:userId
     },
    },
  },

    data: {
      status,
    },
  });
}