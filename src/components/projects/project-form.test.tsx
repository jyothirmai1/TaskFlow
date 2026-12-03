import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import type { ComponentProps } from "react";
import ProjectForm from "./project-form";

const { mockReplace, mockShowToast } = vi.hoisted(() => ({
  mockReplace: vi.fn(),
  mockShowToast: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: mockReplace,
  }),
}));
vi.mock("@/src/components/ui/toast-provider", () => ({
  useToast: () => ({
    showToast: mockShowToast,
  }),
}));

const mockAction = vi.fn() as unknown as ComponentProps<
  typeof ProjectForm
>["action"];

describe("ProjectForm", () => {
  it("should render project form fields", () => {
    render(<ProjectForm action={mockAction} />);
    expect(
      screen.getByRole("textbox", { name: "Project name" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("textbox", { name: "Description" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create" })).toBeInTheDocument();
  });
  it("should display initial project values", () => {
    render(
      <ProjectForm
        action={mockAction}
        initialValues={{
          name: "TaskFlow",
          description: "Project management application",
        }}
      />,
    );
    expect(screen.getByLabelText("Project name")).toHaveValue("TaskFlow");
    expect(screen.getByLabelText("Description")).toHaveValue(
      "Project management application",
    );
  });
  it("should allow users to update project fields", () => {
    render(<ProjectForm action={mockAction} />);
    const nameInput = screen.getByLabelText("Project name");
    const descriptionInput = screen.getByLabelText("Description");

    fireEvent.change(nameInput, {
      target: { value: "TaskFlow Dashboard" },
    });

    fireEvent.change(descriptionInput, {
      target: { value: "Manage projects and tasks" },
    });
    expect(nameInput).toHaveValue("TaskFlow Dashboard");
    expect(descriptionInput).toHaveValue("Manage projects and tasks");
  });

  it("should submit the correct form data", async () => {
    const action = vi.fn(async (_state, formData: FormData) => ({
      values: {
        name: formData.get("name") as string,
        description: formData.get("description") as string,
      },
      errors: undefined,
      message: undefined,
    }));

    render(<ProjectForm action={action} />);

    fireEvent.change(screen.getByLabelText("Project name"), {
      target: { value: "TaskFlow" },
    });

    fireEvent.change(screen.getByLabelText("Description"), {
      target: { value: "Project management application" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Create" }));

    await waitFor(() => {
      expect(action).toHaveBeenCalled();
      const submittedFormData = action.mock.calls[0]?.[1] as FormData;

      expect(submittedFormData.get("name")).toBe("TaskFlow");

      expect(submittedFormData.get("description")).toBe(
        "Project management application",
      );
    });
  });

  it("should display validation errors returned by the action", async () => {
    const action = vi.fn(async () => ({
      values: {
        name: "AB",
        description: "",
      },
      errors: {
        name: ["Project name must have at least 3 characters"],
      },
      message: undefined,
    }));

    render(<ProjectForm action={action} />);

    fireEvent.change(screen.getByLabelText("Project name"), {
      target: { value: "AB" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Create" }));

    expect(
      await screen.findByText("Project name must have at least 3 characters"),
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Project name")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  it("should use the custom submit button text", () => {
    render(<ProjectForm action={mockAction} buttonText="Save Project" />);

    expect(
      screen.getByRole("button", { name: "Save Project" }),
    ).toBeInTheDocument();
  });
});
