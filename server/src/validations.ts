import { Amenity, Highlight } from "@prisma/client";
import { z } from "zod";

import {
    ALLOWED_IMAGE_TYPES,
    ALLOWED_VIDEO_TYPES,
    MAX_IMAGE_BYTES,
    MAX_IMAGES_PER_PROPERTY,
    MAX_MEDIA_PER_PROPERTY,
    MAX_VIDEOS_PER_PROPERTY,
    MAX_VIDEO_BYTES,
} from "./constants.js";
import { MEDIA_KEY_PATTERN } from "./helpers/media.js";

// Request checks, used with validate() in the routes.
// The rules and messages are the same as the client's lib/validations.ts, so a form that
// passes in the browser passes here too.

// ---------------------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------------------

const email = z
    .string({ error: "Email is required" })
    .trim()
    .toLowerCase()
    .min(12, "Must be at least 12 characters. ")
    .max(50, "Must not exceed 50 characters. ")
    .regex(/^[a-zA-Z0-9@.]+$/, "Only numbers, letters, and @ are allowed");

const password = z
    .string({ error: "Password is required" })
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password must not exceed 72 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number");

// the 6-digit token from the verification link or the OTP email
const token = z.string({ error: "Token is required" }).trim().regex(/^\d{6}$/, "OTP must be six digits");

const name = (label: string) =>
    z
        .string({ error: `${label} is required` })
        .trim()
        .min(3, `${label} must be at least 3 characters`)
        .max(50, `${label} must be less than 50 characters`);

const phone = z
    .string({ error: "Phone number is required" })
    .trim()
    .min(10, "Phone number must be at least 10 digits ")
    .regex(/^([+]?[\s0-9]+)?(\d{3,4})?[\-\.\s]?\d{3}[\-\.\s]?\d{4,6}$/, "Invalid phone number");

const place = (label: string) =>
    z
        .string({ error: `${label} is required` })
        .trim()
        .min(3, `${label} must be at least 3 characters`)
        .max(20, `${label} must be less than 20 characters`);

// POST /auth/signup
export const signUpValidation = z.object({
    firstName: name("First name"),
    lastName: name("Last name"),
    email,
    phone,
    state: place("State"),
    city: place("City"),
    password,
    role: z.enum(["tenant", "manager"], { error: "Please select either 'tenant' or 'manager'" }),
});

// POST /auth/manual-signin
export const signInValidation = z.object({
    email,
    password: z.string({ error: "Password is required" }).min(1, "Password is required"),
});

// POST /auth/google-signin: the ID token from Google's sign-in button
export const googleSignInValidation = z.object({
    credential: z.string({ error: "Google credential is required" }).min(1, "Google credential is required"),
});

// POST /auth/email/send-verification-link and /auth/email/send-forget-password-otp
export const emailValidation = z.object({ email });

// POST /auth/email/verify-email-verification-token and /auth/email/verify-forget-password-token
export const verifyTokenValidation = z.object({ email, token });

// POST /auth/change-password (after the OTP was checked)
export const changePasswordValidation = z.object({
    email,
    password,
    // given by /auth/email/verify-forget-password-token
    resetToken: z.string({ error: "Verify the OTP first" }).min(1, "Verify the OTP first"),
});

// PUT /tenants/:id and /managers/:id
export const updateUserValidation = z.object({
    firstName: name("First name").optional(),
    lastName: name("Last name").optional(),
    phone: phone.optional(),
    state: place("State").optional(),
    city: place("City").optional(),
    // managers only
    address: z.string().trim().max(200, "Address must be less than 200 characters").optional(),
});

// ---------------------------------------------------------------------------------------
// Properties
// ---------------------------------------------------------------------------------------

// The form's types (e.g. "room", "self contain", "flat"); the column is free text, as before.
const propertyType = z.string({ error: "Select a property type" }).trim().min(1, "Select a property type").max(50, "Property type is too long");

// true / false, also accepted as the strings "true" / "false" (form data sends strings)
const yesNo = (fallback: boolean) =>
    z.preprocess((value) => (value === "true" ? true : value === "false" ? false : value), z.boolean()).default(fallback);

// [{ key, mediaType }] in the order shown; the first one is the cover
export const mediaListValidation = z
    .array(
        z.object({
            key: z.string().regex(MEDIA_KEY_PATTERN, "Invalid media key"),
            mediaType: z.enum(["image", "video"]),
        }),
    )
    .min(1, "At least one image is required")
    .max(MAX_MEDIA_PER_PROPERTY, `You cannot upload more than ${MAX_MEDIA_PER_PROPERTY} images or videos`)
    .refine((items) => new Set(items.map((item) => item.key)).size === items.length, "The same file was added twice")
    .refine((items) => items.some((item) => item.mediaType === "image"), "At least one image is required")
    .refine(
        (items) => items.filter((item) => item.mediaType === "image").length <= MAX_IMAGES_PER_PROPERTY,
        `Maximum ${MAX_IMAGES_PER_PROPERTY} images allowed`,
    )
    .refine(
        (items) => items.filter((item) => item.mediaType === "video").length <= MAX_VIDEOS_PER_PROPERTY,
        `Maximum ${MAX_VIDEOS_PER_PROPERTY} videos allowed`,
    );

// the full property form also needs a video (same rule as the upload form)
const propertyMediaValidation = mediaListValidation.refine(
    (items) => items.some((item) => item.mediaType === "video"),
    "Please select at least one image and at least one video.",
);

// POST /properties and PUT /properties/:id
export const propertyValidation = z.object({
    name: z.string().trim().min(1, "Name is required").max(120, "Name must be less than 120 characters"),
    description: z.string().trim().min(1, "Description is required").max(5000, "Description is too long"),
    pricePerMonth: z.coerce.number().int().min(100, { message: "Value should not be less that 100 Naira" }),
    otherFees: z.coerce.number().int().min(100, { message: "Value should not be less that 100 Naira" }),
    applicationFee: z.coerce.number().int().min(50, { message: "Value should not be less that 50 Naira" }),
    amenities: z.array(z.enum(Amenity, { error: "Unknown amenity" })).default([]),
    highlights: z.array(z.enum(Highlight, { error: "Unknown highlight" })).default([]),
    isPetsAllowed: yesNo(false),
    isParkingIncluded: yesNo(false),
    propertyType,
    beds: z.coerce.number().int().min(0).max(10).default(0),
    baths: z.coerce.number().int().min(0).max(10).default(0),
    squareFeet: z.coerce.number().int().min(0).default(0),
    address: z.string().trim().min(1, "Address is required").max(200),
    city: z.string().trim().min(1, "City is required").max(100),
    state: z.string().trim().min(1, "State is required").max(100),
    country: z.string().trim().min(1, "Country is required").max(100),
    postalCode: z.string().trim().min(1, "Postal code is required").max(20),
    // false = saved but not shown in search
    activeStatus: yesNo(true),
    mediaUrls: propertyMediaValidation,
});

// GET /properties: "", "any" and missing all mean "no filter"
const filter = <T extends z.ZodType>(schema: T) =>
    z.preprocess((value) => (value === "" || value === "any" ? undefined : value), schema.optional());

export const propertySearchValidation = z
    .object({
        favoriteIds: filter(z.string().regex(/^\d+(,\d+)*$/, "favoriteIds must be ids separated by commas")),
        priceMin: filter(z.coerce.number().min(0)),
        priceMax: filter(z.coerce.number().min(0)),
        beds: filter(z.coerce.number().int().min(0)),
        baths: filter(z.coerce.number().min(0)),
        propertyType: filter(propertyType),
        squareFeetMin: filter(z.coerce.number().min(0)),
        squareFeetMax: filter(z.coerce.number().min(0)),
        // amenities=Pool,Gym: a property must have all of them
        amenities: z.preprocess(
            (value) => (typeof value === "string" && value !== "" && value !== "any" ? value.split(",") : undefined),
            z.array(z.enum(Amenity, { error: "Unknown amenity" })).optional(),
        ),
        latitude: filter(z.coerce.number().min(-90).max(90)),
        longitude: filter(z.coerce.number().min(-180).max(180)),
    })
    .refine((query) => (query.latitude === undefined) === (query.longitude === undefined), {
        message: "Send both latitude and longitude",
    });

export const idValidation = z.object({
    id: z.coerce.number({ error: "Invalid id" }).int().positive("Invalid id"),
});

export const idAndPropertyIdValidation = idValidation.extend({
    propertyId: z.coerce.number({ error: "Invalid property id" }).int().positive("Invalid property id"),
});

// ---------------------------------------------------------------------------------------
// Applications
// ---------------------------------------------------------------------------------------

// the form a tenant fills to apply (also sent with the application fee)
export const applicationValidation = z.object({
    name: z.string().trim().min(1, "Name is required").max(100),
    email: z.string().trim().pipe(z.email("Invalid email address")),
    phoneNumber: z.string().trim().min(10, "Phone number must be at least 10 digits").max(20),
    message: z.string().trim().max(2000).optional(),
});

// GET /applications/:id/:type
export const listApplicationsValidation = idValidation.extend({ type: z.enum(["tenant", "manager"]) });

// PUT /applications/approve
export const approveApplicationValidation = z.object({
    id: z.coerce.number().int().positive("Invalid application id"),
    propertyId: z.coerce.number().int().positive("Invalid property id").optional(),
});

// PUT /applications/close and POST /applications/cancle
export const applicationIdValidation = z.object({
    id: z.coerce.number().int().positive("Invalid application id"),
});

// POST /applications/delete-multiple and /applications/decline-multiple
export const applicationIdsValidation = z.object({
    ids: z.array(z.coerce.number().int().positive()).min(1, "Select at least one application").max(100),
});

// ---------------------------------------------------------------------------------------
// Payments
// ---------------------------------------------------------------------------------------

// POST /payments: start a payment
//   manager, listing fee:   { type: "property", propertyId }
//   tenant, application fee: { type: "application", propertyId, name, email, phoneNumber, message }
export const paymentValidation = z.discriminatedUnion("type", [
    z.object({ type: z.literal("property"), propertyId: z.coerce.number().int().positive("Invalid property id") }),
    applicationValidation.extend({
        type: z.literal("application"),
        propertyId: z.coerce.number().int().positive("Invalid property id"),
    }),
]);

// PUT /payments/update-status: the reference Paystack put in the callback URL
export const paymentReferenceValidation = z.object({
    reference: z.string().trim().min(1, "Payment reference is required").max(100),
});

// ---------------------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------------------

export const sendMessageValidation = z.object({
    receiverId: z.coerce.number().int().positive("Invalid receiver id"),
    receiverRole: z.enum(["manager", "tenant"], { error: "Receiver role must be 'manager' or 'tenant'" }),
    content: z.string().trim().min(1, "Message is required").max(5000, "Message is too long"),
    applicationId: z.coerce.number().int().positive("Invalid application id"),
});

export const conversationValidation = z.object({
    applicationId: z.coerce.number().int().positive("Invalid application id"),
});

export const markMessageReadValidation = z.object({
    messageId: z.coerce.number().int().positive("Invalid message id"),
});

// ---------------------------------------------------------------------------------------
// Media (uploads straight to R2)
// ---------------------------------------------------------------------------------------

const contentType = z.string().trim().min(1, "File type is required");

// POST /media/presigned-url
export const presignedUrlValidation = z
    .object({
        name: z.string().trim().min(1, "File name is required").max(200),
        type: contentType,
        size: z.coerce.number().int().positive("File is empty."),
    })
    .superRefine((file, ctx) => {
        const isImage = ALLOWED_IMAGE_TYPES.includes(file.type);
        const isVideo = ALLOWED_VIDEO_TYPES.includes(file.type);
        if (!isImage && !isVideo) ctx.addIssue({ code: "custom", message: `Unsupported file type: ${file.type || "unknown"}` });
        if (isImage && file.size > MAX_IMAGE_BYTES) ctx.addIssue({ code: "custom", message: `Image "${file.name}" exceeds 10 MB.` });
        if (isVideo && file.size > MAX_VIDEO_BYTES) ctx.addIssue({ code: "custom", message: `Video "${file.name}" exceeds 250 MB.` });
    });

// POST /media/multipart/create (big videos are uploaded in parts)
export const createMultipartValidation = z.object({
    fileName: z.string().trim().min(1, "File name is required").max(200),
    contentType: z.string().refine((type) => ALLOWED_VIDEO_TYPES.includes(type), "Unsupported video format."),
    fileSize: z.coerce.number().int().positive().max(MAX_VIDEO_BYTES, "Video must be between 1 byte and 250 MB."),
});

const videoKey = z.string().regex(/^videos\/[0-9a-f-]{36}\.[a-z0-9]{2,5}$/, "Invalid media key");
const uploadId = z.string().min(1, "uploadId is required").max(1024);

// POST /media/multipart/part-url
export const multipartPartValidation = z.object({
    key: videoKey,
    uploadId,
    partNumber: z.coerce.number().int().min(1).max(10000),
});

// POST /media/multipart/complete
export const completeMultipartValidation = z.object({
    key: videoKey,
    uploadId,
    parts: z.array(z.object({ PartNumber: z.number().int().min(1).max(10000), ETag: z.string().min(1) })).min(1),
});

// POST /media/multipart/abort
export const abortMultipartValidation = z.object({ key: videoKey, uploadId });

// DELETE /media: files uploaded but not used (e.g. removed from the form before saving)
export const deleteMediaValidation = z.object({
    keys: z.array(z.string().regex(MEDIA_KEY_PATTERN, "Invalid media key")).min(1).max(MAX_MEDIA_PER_PROPERTY * 2),
});
