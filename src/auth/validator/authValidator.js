import { z } from "zod";

const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email: z.string().trim().toLowerCase().pipe(z.email("Invalid email address")),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters long")
    .max(72, "Password must be at most 72 characters long"),
});

const loginSchema = z.object({
    email:z.string().trim().toLowerCase().pipe(z.email("Invalid email address")),
    password:z.string().min(1,"Password is required")
})
export { registerSchema, loginSchema };
