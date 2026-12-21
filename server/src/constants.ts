import dotenv from "dotenv";

dotenv.config();

// Every env value and fixed number the server uses, in one place.

export const PORT = Number(process.env.PORT) || 4451;
export const isProduction = process.env.NODE_ENV === "production";
// the frontend: allowed by CORS, and the base of links in emails and Paystack's callback
export const CLIENT_URL = (process.env.CLIENT_URL || "http://localhost:3000").replace(/\/+$/, "");

// ---- Sign in ----
export const JWT_SECRET = process.env.JWT_SECRET as string;
export const TOKEN_EXPIRES_IN = "24h";
// the sign-in token lives in this httpOnly cookie (JavaScript in the page can't read it)
export const SESSION_COOKIE = "session-token";
export const SESSION_MAX_AGE_MS = 24 * 60 * 60 * 1000;
export const BCRYPT_ROUNDS = 8;

// ---- Email verification link and forget-password OTP ----
// both are 6-digit tokens that last 1 hour, saved in VerificationCode (one per email)
export const TOKEN_LIFETIME_MINUTES = 60;
// wrong guesses before a token is thrown away
export const TOKEN_MAX_ATTEMPTS = 5;
// after the OTP is checked, the user has this long to set the new password
export const PASSWORD_RESET_MINUTES = 15;

// ---- Email (Brevo) ----
export const BREVO_API_KEY = process.env.BREVO_API_KEY as string;
// must be a verified sender in Brevo
export const BREVO_SENDER_EMAIL = process.env.BREVO_SENDER_EMAIL as string;
export const BREVO_SENDER_NAME = process.env.BREVO_SENDER_NAME || "Owners";

// ---- Google sign-in ----
// the OAuth client ID the frontend's Google button uses; tokens made for other apps are refused
export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID as string;

// ---- Payments (Paystack) ----
export const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY as string;
// naira: a manager pays to list a property, a tenant pays to apply
export const PROPERTY_FEE = 100;
export const APPLICATION_FEE = 50;

// ---- Applications ----
export const MAX_APPROVED_APPLICATIONS = 2;

// ---- Media (Cloudflare R2) ----
export const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID as string;
export const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID as string;
export const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY as string;
export const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME as string;
// the bucket's public address (https://pub-xxxx.r2.dev or a custom domain): API responses give
// every photo/video a full link built from it, so the frontend needs no R2 setting
export const R2_PUBLIC_URL = (process.env.R2_PUBLIC_URL || "").replace(/\/+$/, "");
export const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/jpg"];
export const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/webm", "video/mkv"];
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_BYTES = 250 * 1024 * 1024; // 250 MB
// a property needs at least 1 photo and 1 video (same rule as the upload form)
export const MAX_IMAGES_PER_PROPERTY = 10;
export const MAX_VIDEOS_PER_PROPERTY = 2;
export const MAX_MEDIA_PER_PROPERTY = MAX_IMAGES_PER_PROPERTY + MAX_VIDEOS_PER_PROPERTY;

// ---- AI suggestions (Gemini) ----
export const GEMINI_API_KEY = process.env.GEMINI_API_KEY as string;
export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
export const AI_MAX_IMAGES = 10;
export const AI_MAX_IMAGE_BYTES = 5 * 1024 * 1024;

// ---- Property search ----
export const SEARCH_RADIUS_KM = 1000;
// Nominatim (geocoding) asks every app to name itself
export const GEOCODER_USER_AGENT = process.env.GEOCODER_USER_AGENT || "OwnersApp/1.0";
