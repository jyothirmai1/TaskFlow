import "server-only";

import { findProjectWithTasks } from "./project.repository";

export async function getProjectBoard(
  projectId: string,
  userId:string
) {
  const project = await findProjectWithTasks(projectId,userId);

  if (!project) {
    return null;
  }

  const taskCounts = {
    total: project.tasks.length,

    todo: project.tasks.filter(
      (task) => task.status === "TODO"
    ).length,

    inProgress: project.tasks.filter(
      (task) => task.status === "IN_PROGRESS"
    ).length,

    done: project.tasks.filter(
      (task) => task.status === "DONE"
    ).length,
  };

  return {
    ...project,
    taskCounts,
  };
}