import { describe, it, expect } from "vitest";
import { projectSchema } from "./project";  

describe("projectSchema",()=>{
  it("should accept valid project data",()=>{
    const result = projectSchema.safeParse({
        name:"TaskFlow",
        description:"Project management application"

    })
    expect(result.success).toBe(true)
  })
  it("project names should not be less than 3 characters",()=>{
     const result = projectSchema.safeParse({
        name:"AB",
        description:""
     })
     expect(result.success).toBe(false)

  })
  it("project name should not be more than 80 chars",()=>{
    const result = projectSchema.safeParse({
        name:"A".repeat(81)
    })
    expect(result.success).toBe(false)
  })
  it("should allow empty description",()=>{
    const result = projectSchema.safeParse({
        name: "TaskFlow",
        description:""
    })
    expect(result.success).toBe(true)
  })
   it("should trim whitespace from project names", () => {
    const result = projectSchema.safeParse({
      name: "  TaskFlow  ",
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.name).toBe("TaskFlow");
    }
  });
  it("project descriptions should not be more than 300 characters", () => {
    const result = projectSchema.safeParse({
      name: "TaskFlow",
      description: "A".repeat(301),
    });
    expect(result.success).toBe(false);
  });



})