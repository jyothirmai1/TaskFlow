
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent,waitFor } from "@testing-library/react";
import { TaskForm } from "@/src/app/(main)/projects/[id]/task-form"

const { mockCreateTask, mockShowToast } = vi.hoisted(() => ({
  mockCreateTask: vi.fn(),
  mockShowToast: vi.fn(),
}));

vi.mock("@/src/app/(main)/projects/[id]/actions", () => ({
  createTask: mockCreateTask,
}));

vi.mock("@/src/components/ui/toast-provider", () => ({
  useToast: () => ({
    showToast: mockShowToast,
  }),
}));

describe("TaskForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render all task form fields", () => {
    render(<TaskForm projectId="project-123" />);

    expect(screen.getByLabelText("Task Title")).toBeInTheDocument();
    expect(screen.getByLabelText("Description")).toBeInTheDocument();
    expect(screen.getByLabelText("Priority")).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Add Task" }),
    ).toBeInTheDocument();
  });

  it("should use LOW as the default priority", () => {
    render(<TaskForm projectId="project-123" />);

    expect(screen.getByLabelText("Priority")).toHaveValue("LOW");
  });

  it("should display all available priority options", () => {
    render(<TaskForm projectId="project-123" />);

    const priority = screen.getByLabelText("Priority");

    expect(priority).toHaveDisplayValue("Low");

    expect(
      screen.getByRole("option", { name: "Medium" }),
    ).toHaveValue("MEDIUM");

    expect(
      screen.getByRole("option", { name: "High" }),
    ).toHaveValue("HIGH");
  });

  it("should allow users to enter task details", () => {
    render(<TaskForm projectId="project-123" />);

    fireEvent.change(screen.getByLabelText("Task Title"), {
      target: { value: "Build dashboard" },
    });

    fireEvent.change(screen.getByLabelText("Description"), {
      target: { value: "Create dashboard UI" },
    });

    fireEvent.change(screen.getByLabelText("Priority"), {
      target: { value: "HIGH" },
    });

    expect(screen.getByLabelText("Task Title")).toHaveValue(
      "Build dashboard",
    );

    expect(screen.getByLabelText("Description")).toHaveValue(
      "Create dashboard UI",
    );

    expect(screen.getByLabelText("Priority")).toHaveValue("HIGH");
  });

it("should submit task data with the correct project ID", async () => {
  mockCreateTask.mockResolvedValueOnce({
    message: "Task created successfully!",
  });

  render(<TaskForm projectId="project-123" />);

  fireEvent.change(screen.getByLabelText("Task Title"), {
    target: { value: "Build dashboard" },
  });

  fireEvent.change(screen.getByLabelText("Description"), {
    target: { value: "Create dashboard UI" },
  });

  fireEvent.change(screen.getByLabelText("Priority"), {
    target: { value: "HIGH" },
  });

  fireEvent.click(screen.getByRole("button", { name: "Add Task" }));

  await waitFor(() => {
    expect(mockCreateTask).toHaveBeenCalled();
  });

  const submittedFormData = mockCreateTask.mock.calls[0][2] as FormData;

  expect(mockCreateTask.mock.calls[0][0]).toBe("project-123");
  expect(submittedFormData.get("title")).toBe("Build dashboard");
  expect(submittedFormData.get("description")).toBe("Create dashboard UI");
  expect(submittedFormData.get("priority")).toBe("HIGH");
});

it("should reset the form and show success toast after task creation", async () => {
  mockCreateTask.mockResolvedValueOnce({
    message: "Task created successfully!",
  });

  render(<TaskForm projectId="project-123" />);

  const titleInput = screen.getByLabelText("Task Title");

  fireEvent.change(titleInput, {
    target: { value: "Build dashboard" },
  });

  fireEvent.click(screen.getByRole("button", { name: "Add Task" }));

  await waitFor(() => {
    expect(mockShowToast).toHaveBeenCalledWith(
      "Task created successfully!",
      "success",
    );
  });

  await waitFor(() => {
    expect(titleInput).toHaveValue("");
  });
});

it("should show an error toast when task creation fails", async () => {
  mockCreateTask.mockResolvedValueOnce({
    message: "Unable to create task",
  });

  render(<TaskForm projectId="project-123" />);

  fireEvent.change(screen.getByLabelText("Task Title"), {
    target: { value: "Build dashboard" },
  });

  fireEvent.click(screen.getByRole("button", { name: "Add Task" }));

  await waitFor(() => {
    expect(mockShowToast).toHaveBeenCalledWith(
      "Unable to create task",
      "error",
    );
  });
});

});
