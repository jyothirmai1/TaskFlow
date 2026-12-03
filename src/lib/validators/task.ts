import { z } from "zod";

export const taskSchema = z.object({
  title: z.string().trim().min(3).max(120),

  description:z.string().trim().max(500).transform((value) => value || null),

  priority: z.enum(["LOW", "MEDIUM", "HIGH"]),
});