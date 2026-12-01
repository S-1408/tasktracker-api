import { z } from "zod";

const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(100, "Name must be at most 100 characters long"),
  // 254 = the longest email address allowed by the email standards
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, "Email must be at most 254 characters long")
    .pipe(z.email("Invalid email address")),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters long")
    .max(72, "Password must be at most 72 characters long"),
});

const loginSchema = z.object({
    email:z.string().trim().toLowerCase().max(254, "Email must be at most 254 characters long").pipe(z.email("Invalid email address")),
    password:z.string().min(1,"Password is required")
})
export { registerSchema, loginSchema };
