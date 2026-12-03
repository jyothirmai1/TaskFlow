import { describe, it, expect, vi, beforeEach } from "vitest";
import { createProject,updateProject,deleteProject } from "./actions";

const { mockCreate, mockRevalidatePath, mockAuth,mockUpdate,mockDeleteMany } =
  vi.hoisted(() => ({
    mockCreate: vi.fn(),
    mockRevalidatePath: vi.fn(),
    mockAuth: vi.fn(),
    mockUpdate: vi.fn(),
    mockDeleteMany: vi.fn(),
  }));

vi.mock("@/src/lib/prisma", () => ({
  prisma: {
    project: {
      create: mockCreate,
      update:mockUpdate,
      deleteMany:mockDeleteMany
    },
  },
}));

vi.mock("@/src/auth", () => ({
  auth: mockAuth,
}));

vi.mock("next/cache", () => ({
  revalidatePath: mockRevalidatePath,
}));

vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(`NEXT_REDIRECT:${path}`);
  },
}));

describe("createProject", () => {
 beforeEach(() => {
  vi.clearAllMocks();

  mockAuth.mockResolvedValue({
    user: {
      id: "user-123",
    },
  });
});
  it("should create a project successfully", async () => {
    mockCreate.mockResolvedValueOnce({
      id: "project-123",
    });

    const formData = new FormData();
    formData.set("name", "TaskFlow");
    formData.set("description", "Project management application");

    const result = await createProject({}, formData);

    expect(mockCreate).toHaveBeenCalledWith({
      data: {
        name: "TaskFlow",
        description: "Project management application",
        ownerId: "user-123",
      },
    });

    expect(mockRevalidatePath).toHaveBeenCalledWith("/projects");

    expect(result).toEqual({
      message: "Project created successfully!",
    });
  });

  it("should return validation errors for invalid data", async () => {
    const formData = new FormData();
    formData.set("name", "AB");
    formData.set("description", "");

    const result = await createProject({}, formData);

    expect(result.errors?.name).toBeDefined();
    expect(mockCreate).not.toHaveBeenCalled();
    expect(mockRevalidatePath).not.toHaveBeenCalled();
  });

  it("should return an error when database creation fails", async () => {
    mockCreate.mockRejectedValueOnce(new Error("Database error"));

    const formData = new FormData();
    formData.set("name", "TaskFlow");
    formData.set("description", "Project management application");

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await createProject({}, formData);

    expect(result.message).toBe("Unable to create project. Please try again.");

    expect(mockRevalidatePath).not.toHaveBeenCalled();

    consoleSpy.mockRestore();
  });

  it("should redirect unauthenticated users to login", async () => {
    mockAuth.mockResolvedValueOnce(null);

    const formData = new FormData();
    formData.set("name", "TaskFlow");
    formData.set("description", "Project management application");

    await expect(createProject({}, formData)).rejects.toThrow(
      "NEXT_REDIRECT:/login",
    );

    expect(mockCreate).not.toHaveBeenCalled();
  });

it("should update a project successfully", async () => {
  mockUpdate.mockResolvedValueOnce({
    id: "project-123",
  });

  const formData = new FormData();
  formData.set("name", "Updated TaskFlow");
  formData.set("description", "Updated project description");

  const result = await updateProject("project-123", {}, formData);

  expect(mockUpdate).toHaveBeenCalledWith({
    where: {
      id: "project-123",
      ownerId: "user-123",
    },
    data: {
      name: "Updated TaskFlow",
      description: "Updated project description",
    },
  });

  expect(mockRevalidatePath).toHaveBeenCalledWith("/projects");
  expect(mockRevalidatePath).toHaveBeenCalledWith(
    "/projects/project-123/edit",
  );

  expect(result.message).toBe("Project updated successfully!");
});

it("should return validation errors when updating with invalid data", async () => {
  const formData = new FormData();
  formData.set("name", "AB");
  formData.set("description", "");

  const result = await updateProject("project-123", {}, formData);

  expect(result.errors?.name).toBeDefined();
  expect(mockUpdate).not.toHaveBeenCalled();
});

it("should return an error when project update fails", async () => {
  mockUpdate.mockRejectedValueOnce(new Error("Database error"));

  const formData = new FormData();
  formData.set("name", "Updated TaskFlow");
  formData.set("description", "Updated description");

  const consoleSpy = vi
    .spyOn(console, "error")
    .mockImplementation(() => {});

  const result = await updateProject("project-123", {}, formData);

  expect(result.message).toBe(
    "Unable to update project. Please try again.",
  );

  expect(mockRevalidatePath).not.toHaveBeenCalled();

  consoleSpy.mockRestore();
});

it("should redirect unauthenticated users when updating a project", async () => {
  mockAuth.mockResolvedValueOnce(null);

  const formData = new FormData();
  formData.set("name", "Updated TaskFlow");
  formData.set("description", "Updated description");

  await expect(
    updateProject("project-123", {}, formData),
  ).rejects.toThrow("NEXT_REDIRECT:/login");

  expect(mockUpdate).not.toHaveBeenCalled();
});


it("should delete a project successfully", async () => {
  mockDeleteMany.mockResolvedValueOnce({
    count: 1,
  });

  const result = await deleteProject("project-123", new FormData());

  expect(mockDeleteMany).toHaveBeenCalledWith({
    where: {
      id: "project-123",
      ownerId: "user-123",
    },
  });

  expect(mockRevalidatePath).toHaveBeenCalledWith("/projects");

  expect(result).toEqual({
    success: true,
    message: "Project deleted successfully!",
  });
});

it("should return an error when the project is not found", async () => {
  mockDeleteMany.mockResolvedValueOnce({
    count: 0,
  });

  const result = await deleteProject("project-123", new FormData());

  expect(result).toEqual({
    success: false,
    message: "Project not found or could not be deleted.",
  });

  expect(mockRevalidatePath).not.toHaveBeenCalled();
});

it("should return an error when project deletion fails", async () => {
  mockDeleteMany.mockRejectedValueOnce(new Error("Database error"));

  const consoleSpy = vi
    .spyOn(console, "error")
    .mockImplementation(() => {});

  const result = await deleteProject("project-123", new FormData());

  expect(result).toEqual({
    success: false,
    message: "Unable to delete project. Please try again.",
  });

  expect(mockRevalidatePath).not.toHaveBeenCalled();

  consoleSpy.mockRestore();
});

it("should redirect unauthenticated users when deleting a project", async () => {
  mockAuth.mockResolvedValueOnce(null);

  await expect(
    deleteProject("project-123", new FormData()),
  ).rejects.toThrow("NEXT_REDIRECT:/login");

  expect(mockDeleteMany).not.toHaveBeenCalled();
});


});
