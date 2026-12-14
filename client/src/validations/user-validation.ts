import { z } from "zod";

import { phone } from "@/validations/auth-validation";

// Same rules as the API's updateUserValidation.
const name = (label: string) =>
  z.string().trim().min(3, `${label} must be at least 3 characters`).max(50, `${label} must be less than 50 characters`);

export const settingsSchema = z.object({
  firstName: name("First name"),
  lastName: name("Last name"),
  phone,
});

export type SettingsFormValues = z.infer<typeof settingsSchema>;
