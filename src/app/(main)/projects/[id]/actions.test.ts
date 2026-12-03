
import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
} from "./actions";

const {
  mockCreate,
  mockFindUnique,
  mockUpdateMany,
  mockDeleteMany,
  mockRevalidatePath,
  mockAuth,
  mockMoveTaskToStatus,
} = vi.hoisted(() => ({
  mockCreate: vi.fn(),
  mockFindUnique: vi.fn(),
  mockUpdateMany: vi.fn(),
  mockDeleteMany: vi.fn(),
  mockRevalidatePath: vi.fn(),
  mockAuth: vi.fn(),
  mockMoveTaskToStatus: vi.fn(),
}));

vi.mock("@/src/lib/prisma", () => ({
  prisma: {
    project: {
      findUnique: mockFindUnique,
    },
    task: {
      create: mockCreate,
      updateMany: mockUpdateMany,
      deleteMany: mockDeleteMany,
    },
  },
}));

vi.mock("@/src/auth", () => ({
  auth: mockAuth,
}));

vi.mock("next/cache", () => ({
  revalidatePath: mockRevalidatePath,
}));

vi.mock("@/src/server/tasks/task.service", () => ({
  moveTaskToStatus: mockMoveTaskToStatus,
}));

vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(`NEXT_REDIRECT:${path}`);
  },
}));

function createFormData(
  title = "Test task",
  description = "Test description",
  priority = "HIGH"
) {
  const formData = new FormData();

  formData.set("title", title);
  formData.set("description", description);
  formData.set("priority", priority);

  return formData;
}

const projectId = "project-123";
const taskId = "task-123";

beforeEach(() => {
  vi.resetAllMocks();

  mockAuth.mockResolvedValue({
    user: { id: "user-123" },
  });
});

// CREATE TASK
describe("createTask", () => {
  it("creates a task successfully", async () => {
    mockFindUnique.mockResolvedValue({ id: projectId });
    mockCreate.mockResolvedValue({});

    const result = await createTask(
      projectId,
      {},
      createFormData()
    );

    expect(mockFindUnique).toHaveBeenCalledWith({
      where: {
        id: projectId,
        ownerId: "user-123",
      },
      select: { id: true },
    });

    expect(mockCreate).toHaveBeenCalledWith({
      data: {
        title: "Test task",
        description: "Test description",
        priority: "HIGH",
        projectId,
      },
    });

    expect(mockRevalidatePath).toHaveBeenCalledWith(
      `/projects/${projectId}`
    );

    expect(result.message).toBe("Task created successfully!");
  });

  it("returns validation errors for invalid input", async () => {
    const result = await createTask(
      projectId,
      {},
      createFormData("AB")
    );

    expect(result.errors?.title).toBeDefined();
    expect(mockFindUnique).not.toHaveBeenCalled();
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("returns an error when the project does not exist", async () => {
    mockFindUnique.mockResolvedValue(null);

    const result = await createTask(
      projectId,
      {},
      createFormData()
    );

    expect(result.message).toBe("Project not found.");
    expect(mockCreate).not.toHaveBeenCalled();
    expect(mockRevalidatePath).not.toHaveBeenCalled();
  });

  it("handles database errors", async () => {
    mockFindUnique.mockResolvedValue({ id: projectId });
    mockCreate.mockRejectedValue(new Error("Database error"));

    const result = await createTask(
      projectId,
      {},
      createFormData()
    );

    expect(result.message).toBe(
      "Unable to create task. Please try again."
    );

    expect(mockRevalidatePath).not.toHaveBeenCalled();
  });

  it("redirects unauthenticated users", async () => {
    mockAuth.mockResolvedValueOnce(null);

    await expect(
      createTask(projectId, {}, createFormData())
    ).rejects.toThrow("NEXT_REDIRECT:/login");

    expect(mockCreate).not.toHaveBeenCalled();
  });
});

// UPDATE TASK
describe("updateTask", () => {
  it("updates a task successfully", async () => {
    mockUpdateMany.mockResolvedValue({ count: 1 });

    const result = await updateTask(
      projectId,
      taskId,
      {},
      createFormData()
    );

    expect(mockUpdateMany).toHaveBeenCalledWith({
      where: {
        id: taskId,
        projectId,
        project: {
          is: {
            ownerId: "user-123",
          },
        },
      },
      data: {
        title: "Test task",
        description: "Test description",
        priority: "HIGH",
      },
    });

    expect(mockRevalidatePath).toHaveBeenCalledWith(
      `/projects/${projectId}`
    );

    expect(result.message).toBe("Task updated successfully!");
  });

  it("returns validation errors for invalid input", async () => {
    const result = await updateTask(
      projectId,
      taskId,
      {},
      createFormData("AB")
    );

    expect(result.errors?.title).toBeDefined();
    expect(mockUpdateMany).not.toHaveBeenCalled();
  });

  it("returns not found when no task is updated", async () => {
    mockUpdateMany.mockResolvedValue({ count: 0 });

    const result = await updateTask(
      projectId,
      taskId,
      {},
      createFormData()
    );

    expect(result.message).toBe("Task not found.");
    expect(mockRevalidatePath).not.toHaveBeenCalled();
  });

  it("handles database errors", async () => {
    mockUpdateMany.mockRejectedValue(new Error("Database error"));

    const result = await updateTask(
      projectId,
      taskId,
      {},
      createFormData()
    );

    expect(result.message).toBe(
      "Unable to update task. Please try again."
    );

    expect(mockRevalidatePath).not.toHaveBeenCalled();
  });

  it("redirects unauthenticated users", async () => {
    mockAuth.mockResolvedValueOnce(null);

    await expect(
      updateTask(projectId, taskId, {}, createFormData())
    ).rejects.toThrow("NEXT_REDIRECT:/login");

    expect(mockUpdateMany).not.toHaveBeenCalled();
  });
});

// UPDATE TASK STATUS
describe("updateTaskStatus", () => {
  it("moves a task to a new status successfully", async () => {
    mockMoveTaskToStatus.mockResolvedValue({
      success: true,
      message: "Task status updated.",
    });

    const result = await updateTaskStatus(
      projectId,
      taskId,
      "DONE"
    );

    expect(mockMoveTaskToStatus).toHaveBeenCalledWith(
      projectId,
      taskId,
      "user-123",
      "DONE"
    );

    expect(mockRevalidatePath).toHaveBeenCalledWith(
      `/projects/${projectId}`
    );

    expect(result.success).toBe(true);
  });

  it("rejects an invalid status", async () => {
    const result = await updateTaskStatus(
      projectId,
      taskId,
      "INVALID_STATUS"
    );

    expect(result.success).toBe(false);
    expect(result.message).toBe("Invalid task status.");
    expect(mockMoveTaskToStatus).not.toHaveBeenCalled();
  });

  it("returns service errors without revalidating", async () => {
    mockMoveTaskToStatus.mockResolvedValue({
      success: false,
      message: "Task not found.",
    });

    const result = await updateTaskStatus(
      projectId,
      taskId,
      "DONE"
    );

    expect(result.success).toBe(false);
    expect(mockRevalidatePath).not.toHaveBeenCalled();
  });

  it("redirects unauthenticated users", async () => {
    mockAuth.mockResolvedValueOnce(null);

    await expect(
      updateTaskStatus(projectId, taskId, "DONE")
    ).rejects.toThrow("NEXT_REDIRECT:/login");

    expect(mockMoveTaskToStatus).not.toHaveBeenCalled();
  });
});

// DELETE TASK
describe("deleteTask", () => {
  it("deletes a task successfully", async () => {
    mockDeleteMany.mockResolvedValue({ count: 1 });

    const result = await deleteTask(
      projectId,
      taskId,
      new FormData()
    );

    expect(mockDeleteMany).toHaveBeenCalledWith({
      where: {
        id: taskId,
        projectId,
        project: {
          is: {
            ownerId: "user-123",
          },
        },
      },
    });

    expect(mockRevalidatePath).toHaveBeenCalledWith(
      `/projects/${projectId}`
    );

    expect(result).toEqual({
      success: true,
      message: "Task deleted successfully!",
    });
  });

  it("returns not found when no task is deleted", async () => {
    mockDeleteMany.mockResolvedValue({ count: 0 });

    const result = await deleteTask(
      projectId,
      taskId,
      new FormData()
    );

    expect(result.success).toBe(false);
    expect(result.message).toBe(
      "Task not found or could not be deleted."
    );

    expect(mockRevalidatePath).not.toHaveBeenCalled();
  });

  it("handles database errors", async () => {
    mockDeleteMany.mockRejectedValue(new Error("Database error"));

    const result = await deleteTask(
      projectId,
      taskId,
      new FormData()
    );

    expect(result.success).toBe(false);
    expect(result.message).toBe(
      "Unable to delete task. Please try again."
    );

    expect(mockRevalidatePath).not.toHaveBeenCalled();
  });

  it("redirects unauthenticated users", async () => {
    mockAuth.mockResolvedValueOnce(null);

    await expect(
      deleteTask(projectId, taskId, new FormData())
    ).rejects.toThrow("NEXT_REDIRECT:/login");

    expect(mockDeleteMany).not.toHaveBeenCalled();
  });
});
