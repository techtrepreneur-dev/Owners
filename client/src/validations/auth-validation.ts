import { z } from "zod";

// Same rules and messages as the API (server/src/validations.ts).

// API rule: 12-50 characters, letters, numbers, @ and . only
const email = z
  .string()
  .trim()
  .min(12, "Must be at least 12 characters. ")
  .max(50, "Must not exceed 50 characters. ")
  .regex(/^[a-zA-Z0-9@.]+$/, "Only numbers, letters, and @ are allowed");

// API rule: 8-72 characters, an uppercase letter and a number
const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must not exceed 72 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[0-9]/, "Password must contain at least one number");

const name = z
  .string()
  .trim()
  .min(3, "Name must be at least 3 characters")
  .max(50, "Name must be less than 50 characters");

export const phone = z
  .string()
  .trim()
  .min(10, "Phone number must be at least 10 digits ")
  .regex(/^([+]?[\s0-9]+)?(\d{3,4})?[\-\.\s]?\d{3}[\-\.\s]?\d{4,6}$/, "Invalid phone number");

const place = (label: string) =>
  z
    .string()
    .trim()
    .min(3, `${label} must be at least 3 characters`)
    .max(20, `${label} must be less than 20 characters`);

export const signUpSchema = z
  .object({
    firstName: name,
    lastName: name,
    email,
    phone,
    state: place("State"),
    city: place("City"),
    role: z.enum(["tenant", "manager"], { error: "Please select either 'tenant' or 'manager'" }),
    password,
    confirmPassword: z.string(),
    agreedToTerms: z.boolean().refine((value) => value, "Accept the terms to continue"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export type SignUpFormValues = z.infer<typeof signUpSchema>;

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional(),
});

export type SignInFormValues = z.infer<typeof signInSchema>;

export const emailSchema = z.object({ email });

export type EmailFormValues = z.infer<typeof emailSchema>;

// API rule: the OTP is six digits
export const otpSchema = z.object({
  otp: z.string().trim().regex(/^\d{6}$/, "OTP must be six digits"),
});

export type OtpFormValues = z.infer<typeof otpSchema>;

export const changePasswordSchema = z
  .object({
    password,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
