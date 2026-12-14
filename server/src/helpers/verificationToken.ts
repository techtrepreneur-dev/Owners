import { randomInt, timingSafeEqual } from "node:crypto";

import { TOKEN_LIFETIME_MINUTES, TOKEN_MAX_ATTEMPTS } from "../constants.js";
import { prisma } from "../utils.js";

// The 6-digit token in the verification link and the forget-password OTP.
// Saved in VerificationCode, one per email: a new one replaces the old one (like before).

// Makes a new token for the email, saves it and returns it (to put in the email).
export async function saveVerificationToken(email: string) {
    const token = randomInt(100000, 1000000).toString();
    const expiresAt = new Date(Date.now() + TOKEN_LIFETIME_MINUTES * 60 * 1000);

    await prisma.verificationCode.upsert({
        where: { email },
        create: { email, token, expiresAt },
        update: { token, expiresAt, attempts: 0, createdAt: new Date() },
    });
    return token;
}

export type TokenCheck = "ok" | "not-found" | "wrong" | "expired" | "too-many-attempts";

// Checks a token without using it up. A wrong guess counts; after TOKEN_MAX_ATTEMPTS the token is deleted.
export async function checkVerificationToken(email: string, token: string): Promise<TokenCheck> {
    const saved = await prisma.verificationCode.findUnique({ where: { email } });
    if (!saved) return "not-found";

    if (saved.expiresAt.getTime() < Date.now()) return "expired";

    const same = saved.token.length === token.length && timingSafeEqual(Buffer.from(saved.token), Buffer.from(token));
    if (same) return "ok";

    const attempts = saved.attempts + 1;
    if (attempts >= TOKEN_MAX_ATTEMPTS) {
        await prisma.verificationCode.deleteMany({ where: { email } });
        return "too-many-attempts";
    }
    await prisma.verificationCode.update({ where: { email }, data: { attempts } });
    return "wrong";
}
