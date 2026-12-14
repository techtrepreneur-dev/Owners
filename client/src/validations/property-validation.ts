import { z } from "zod";

// Same rules as the API's propertyValidation (media is checked by uploadMediaToR2).
const fee = (min: number, unit: string) =>
  z.coerce.number().int().min(min, { message: `Value should not be less that ${min} ${unit}` });

const count = z.preprocess((value) => (value === "" || value == null ? 0 : value), z.coerce.number().int().min(0).max(10));

export const propertyFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120, "Name must be less than 120 characters"),
  description: z.string().trim().min(1, "Description is required").max(5000, "Description is too long"),
  propertyType: z.string().trim().min(1, "Select a property type").max(50),
  pricePerMonth: fee(100, "Naira"),
  otherFees: fee(100, "Naira"),
  applicationFee: fee(50, "Naira"),
  beds: count,
  baths: count,
  squareFeet: z.preprocess((value) => (value === "" || value == null ? 0 : value), z.coerce.number().int().min(0)),
  amenities: z.array(z.string()),
  highlights: z.array(z.string()),
  isPetsAllowed: z.boolean(),
  isParkingIncluded: z.boolean(),
  activeStatus: z.boolean(),
  address: z.string().trim().min(1, "Address is required").max(200),
  city: z.string().trim().min(1, "City is required").max(100),
  state: z.string().trim().min(1, "State is required").max(100),
  country: z.string().trim().min(1, "Country is required").max(100),
  postalCode: z.string().trim().min(1, "Postal code is required").max(20),
});

export type PropertyFormValues = z.infer<typeof propertyFormSchema>;
export type PropertyFieldErrors = Partial<Record<keyof PropertyFormValues | "photoUrls", string[]>>;

// Reads the property form (FormData from the <form>) plus the switch values kept in state.
export const readPropertyForm = (
  formData: FormData,
  switches: Pick<PropertyFormValues, "isPetsAllowed" | "isParkingIncluded" | "activeStatus">,
) => {
  const text = (key: string) => String(formData.get(key) ?? "");
  return propertyFormSchema.safeParse({
    name: text("name"),
    description: text("description"),
    propertyType: text("propertyType"),
    pricePerMonth: text("pricePerMonth"),
    otherFees: text("otherFees"),
    applicationFee: text("applicationFee"),
    beds: text("beds"),
    baths: text("baths"),
    squareFeet: text("squareFeet"),
    amenities: formData.getAll("amenities").map(String),
    highlights: formData.getAll("highlights").map(String),
    address: text("address"),
    city: text("city"),
    state: text("state"),
    country: text("country"),
    postalCode: text("postalCode"),
    ...switches,
  });
};
