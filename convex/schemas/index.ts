import { z } from "zod";

// ===== TODOS =====
export const todoSchema = z.object({
  text: z.string().min(1, "Text is required"),
  completed: z.boolean(),
});

export const createTodoSchema = todoSchema.pick({ text: true });
export const updateTodoSchema = todoSchema.partial();

// ===== PRODUCTS =====
export const productSchema = z.object({
  title: z.string().min(1, "Title is required"),
  imageId: z.string(),
  price: z.number().positive("Price must be positive"),
});

export const createProductSchema = productSchema;
export const updateProductSchema = productSchema.partial();
