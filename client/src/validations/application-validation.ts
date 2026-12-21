import { z } from "zod";

// Same rules as the API's applicationValidation.
export const applicationSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name is too long"),
  email: z.string().trim().pipe(z.email("Invalid email address")),
  phoneNumber: z.string().trim().min(10, "Phone number must be at least 10 digits").max(20, "Phone number is too long"),
  message: z.string().trim().max(2000, "Message is too long").optional(),
});

export type ApplicationFormValues = z.infer<typeof applicationSchema>;
