import "server-only";

import { updateTaskStatusInDatabase } from "./task.repository";

import type { TaskStatus } from "@/src/types/task";

export async function moveTaskToStatus(
  projectId: string,
  taskId: string,
  userId:string,
  status: TaskStatus
) {
  const result = await updateTaskStatusInDatabase(
    projectId,
    taskId,
    userId,
    status
  );

  if (result.count !== 1) {
    return {
      success: false,
      message: "Task not found.",
    };
  }

  return {
    success: true,
    message: "Task status updated.",
  };
}