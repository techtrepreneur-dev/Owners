import { rateLimit } from "express-rate-limit";

// Limits on the requests that send emails, check 6-digit tokens or cost money.
// Counts are kept in memory per IP (or per signed-in user), and reset when the server restarts.

const FIFTEEN_MINUTES = 15 * 60 * 1000;
const ONE_HOUR = 60 * 60 * 1000;

const limiter = (options: { windowMs: number; limit: number; error: string; onlyFailures?: boolean; perUser?: boolean }) =>
  rateLimit({
    windowMs: options.windowMs,
    limit: options.limit,
    // true: only failed requests count (a correct password or token never locks anyone out)
    skipSuccessfulRequests: options.onlyFailures ?? false,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    ...(options.perUser ? { keyGenerator: (req) => `${req.role}:${req.userId}` } : {}),
    message: { success: false, error: options.error },
  });

// POST /auth/manual-signin: 10 wrong passwords per 15 minutes
export const signInLimiter = limiter({
  windowMs: FIFTEEN_MINUTES,
  limit: 10,
  onlyFailures: true,
  error: "Too many sign-in attempts. Try again in 15 minutes",
});

// the routes that send an email (verification link, forget-password OTP)
export const sendEmailLimiter = limiter({
  windowMs: FIFTEEN_MINUTES,
  limit: 5,
  error: "Too many emails requested. Try again in 15 minutes",
});

// the routes that check a 6-digit token: 10 wrong tokens per 15 minutes
export const checkTokenLimiter = limiter({
  windowMs: FIFTEEN_MINUTES,
  limit: 10,
  onlyFailures: true,
  error: "Too many attempts. Try again in 15 minutes",
});

// POST /payments: each one starts a Paystack payment
export const paymentLimiter = limiter({
  windowMs: FIFTEEN_MINUTES,
  limit: 15,
  perUser: true,
  error: "Too many payment attempts. Try again in a few minutes",
});

// POST /properties/ai-suggestion: each one is a paid AI request
export const aiLimiter = limiter({
  windowMs: ONE_HOUR,
  limit: 20,
  perUser: true,
  error: "Too many suggestions requested. Try again later",
});
