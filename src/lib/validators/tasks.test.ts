import { describe, it, expect } from "vitest";
import { taskSchema } from "./task";

describe("taskSchema",()=>{
  it("should accept valid task data", () => {
    const result = taskSchema.safeParse({
      title: "Build dashboard",
      description: "Create the main dashboard UI",
      priority: "HIGH",
    });

    expect(result.success).toBe(true);
  });
   it("should reject titles shorter than 3 characters", () => {
    const result = taskSchema.safeParse({
      title: "AB",
      description: "",
      priority: "LOW",
    });

    expect(result.success).toBe(false);
  });
   it("should reject titles longer than 120 characters", () => {
    const result = taskSchema.safeParse({
      title: "A".repeat(121),
      description: "",
      priority: "LOW",
    });

    expect(result.success).toBe(false);
  });
    it("should reject descriptions longer than 500 characters", () => {
    const result = taskSchema.safeParse({
      title: "Build dashboard",
      description: "A".repeat(501),
      priority: "MEDIUM",
    });

    expect(result.success).toBe(false);
  });
   it("should convert an empty description into null", () => {
    const result = taskSchema.safeParse({
      title: "Build dashboard",
      description: "",
      priority: "LOW",
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.description).toBeNull();
    }
  });
 it("should reject an invalid priority", () => {
    const result = taskSchema.safeParse({
      title: "Build dashboard",
      description: "",
      priority: "URGENT",
    });

    expect(result.success).toBe(false);
  });
   it("should trim whitespace from the title", () => {
    const result = taskSchema.safeParse({
      title: "  Build dashboard  ",
      description: "",
      priority: "HIGH",
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.title).toBe("Build dashboard");
    }
  });
})
