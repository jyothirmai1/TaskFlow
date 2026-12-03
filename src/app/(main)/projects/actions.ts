"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/src/lib/prisma";
import { projectSchema } from "@/src/lib/validators/project";
import { requireUser } from "@/src/lib/auth/require-user"

export type ProjectFormState = {
  message?: string;
  errors?: {
    name?: string[];
    description?: string[];
  };
  values?: {
    name?: string;
    description?: string;
  };
};

export async function createProject(
  _prevState: ProjectFormState,
  formData: FormData
): Promise<ProjectFormState> {
  const user = await requireUser();

  const values = {
    name: String(formData.get("name") ?? ""),
    description: String(formData.get("description") ?? ""),
  };

  const result = projectSchema.safeParse(values);

  if (!result.success) {
    return {
      values,
      errors: result.error.flatten().fieldErrors,
    };
  }
  try{
  await prisma.project.create({
    data: {
      ...result.data,
      ownerId:user.id
    }
  });

  revalidatePath("/projects");

  return {
    message: "Project created successfully!",
  };
}catch(error){
    console.error("Create project error:", error);

    return {
      values,
      message: "Unable to create project. Please try again.",
    };
  }
}


export async function updateProject(
  id: string,
  _prevState: ProjectFormState,
  formData: FormData
): Promise<ProjectFormState> {

  const user = await requireUser();
  const values = {
    name: String(formData.get("name") ?? ""),
    description: String(formData.get("description") ?? ""),
  };

  const result = projectSchema.safeParse(values);

  if (!result.success) {
    return {
      values,
      errors: result.error.flatten().fieldErrors,
    };
  }
  try{
  await prisma.project.update({
    where: { 
      id,
      ownerId:user.id
     },
    data: result.data,
  });

  revalidatePath("/projects");
  revalidatePath(`/projects/${id}/edit`);

  return {
    values: result.data,
    message: "Project updated successfully!",
  };
} catch(error){
    console.error("Update project error:", error);

    return {
      values,
      message: "Unable to update project. Please try again.",
    };
 }
}


export async function deleteProject(
  id: string,
  _formData: FormData
) {
  const user = await requireUser();

  try {
    const result = await prisma.project.deleteMany({
      where: {
        id,
        ownerId: user.id,
      },
    });

    if (result.count === 0) {
      return {
        success: false,
        message: "Project not found or could not be deleted.",
      };
    }

    revalidatePath("/projects");

    return {
      success: true,
      message: "Project deleted successfully!",
    };
  } catch (error) {
    console.error("Delete project error:", error);

    return {
      success: false,
      message: "Unable to delete project. Please try again.",
    };
  }
}