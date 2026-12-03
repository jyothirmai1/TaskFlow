export type TaskFormState = {
  message?: string;
  resetForm?: boolean;
  errors?: {
    title?: string[];
    description?: string[];
    priority?: string[];
  
  };
};

export type TaskStatus =
  | "TODO"
  | "IN_PROGRESS"
  | "DONE";

