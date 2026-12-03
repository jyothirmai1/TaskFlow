"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

import { prisma } from "@/src/lib/prisma";
import { taskSchema } from "@/src/lib/validators/task";
import type { TaskFormState } from "@/src/types/task";
import { moveTaskToStatus } from "@/src/server/tasks/task.service";
import { requireUser } from "@/src/lib/auth/require-user";

const statusSchema = z.enum([
  "TODO",
  "IN_PROGRESS",
  "DONE",
]);

function getFieldErrors(error: z.ZodError) {
  const errors: NonNullable<TaskFormState["errors"]> = {};

  for (const issue of error.issues) {
    const field = issue.path[0];

    if (
      field === "title" ||
      field === "description" ||
      field === "priority"
    ) {
      (errors[field] ??= []).push(issue.message);
    }
  }

  return errors;
}

// CREATE TASK
export async function createTask(
  projectId: string,
  previousState: TaskFormState,
  formData: FormData
): Promise<TaskFormState> {
  const user = await requireUser();
  const parsed = taskSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    priority: String(formData.get("priority") ?? "MEDIUM"),
  });

  if (!parsed.success) {
    return {
      errors: getFieldErrors(parsed.error),
    };
  }
 try{
  const project = await prisma.project.findUnique({
    where: { 
        id: projectId,
        ownerId: user.id,
     },
    select: { id: true },
  });

  if (!project) {
    return { message: "Project not found." };
  }

  await prisma.task.create({
    data: {
      ...parsed.data,
      projectId,
    },
  });

  revalidatePath(`/projects/${projectId}`);

  return { message: "Task created successfully!" };
  
  } catch (error) {
    console.error("Create task error:", error);

    return {
      message: "Unable to create task. Please try again.",
    };
  }
}



// UPDATE TASK
export async function updateTask(
  projectId: string,
  taskId: string,
  _previousState: TaskFormState,
  formData: FormData
): Promise<TaskFormState> {
  const user = await requireUser();

  const parsed = taskSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    priority: String(formData.get("priority") ?? "MEDIUM"),
  });

  if (!parsed.success) {
    return {
      errors: getFieldErrors(parsed.error),
    };
  }
  try{
  const result = await prisma.task.updateMany({
    where: {
      id: taskId,
      projectId,
      project: {
        is: {
          ownerId: user.id,
        },
      },
    },
    data: parsed.data,
  });

  if (result.count === 0) {
    return {
      message: "Task not found.",
    };
  }

  revalidatePath(`/projects/${projectId}`);

  return {
    message: "Task updated successfully!",
  };
}catch(error){
   console.error("Update task error:", error);

  return {
    message: "Unable to update task. Please try again.",
  };
}
}


// UPDATE TASK STATUS
export async function updateTaskStatus(
  projectId: string,
  taskId: string,
   nextStatus: unknown
) {
  
  const user = await requireUser();

   const parsed = statusSchema.safeParse(nextStatus);

  if (!parsed.success){
    return {
      success: false,
      message: "Invalid task status.",
    };
  }

  const result = await moveTaskToStatus(projectId,taskId,user.id,parsed.data)

   if(!result.success){
    return result
   }

  revalidatePath(`/projects/${projectId}`);

    return result
}

// DELETE TASK
export async function deleteTask(
  projectId: string,
  taskId: string,
  formData: FormData
) {
  const user = await requireUser();
  try{
  const result = await prisma.task.deleteMany({
    where: {
      id: taskId,
      projectId,
       project: {
        is: {
          ownerId: user.id,
        },
      },
    },
  });

  if (result.count === 0) {
    return {
      success: false,
      message: "Task not found or could not be deleted.",
    };
  }

  revalidatePath(`/projects/${projectId}`);

   return {
    success: true,
    message: "Task deleted successfully!",
  };
} catch(error){
   console.error("Delete task error:", error);

    return {
      success: false,
      message: "Unable to delete task. Please try again.",
    };
  }
}