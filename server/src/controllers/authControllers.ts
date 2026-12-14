import type { CookieOptions, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import {
    BCRYPT_ROUNDS,
    isProduction,
    JWT_SECRET,
    PASSWORD_RESET_MINUTES,
    SESSION_COOKIE,
    SESSION_MAX_AGE_MS,
    TOKEN_EXPIRES_IN,
} from "../constants.js";
import { getGoogleEmail } from "../helpers/google.js";
import { sendForgetPasswordOtpEmail, sendVerificationEmail } from "../helpers/sendEmail.js";
import { checkVerificationToken, saveVerificationToken } from "../helpers/verificationToken.js";
import { getUserByEmail, prisma, updateUserByEmail } from "../utils.js";

// Sign up -> verification link by email -> verify -> sign in (password or Google).
// Forget password: OTP by email -> verify OTP -> change password.

type User = { id: number; email: string; role: string; firstName: string };

const signToken = (user: User) =>
    jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: TOKEN_EXPIRES_IN });

// The session cookie. httpOnly: page scripts can't read it. sameSite lax: other sites can't make
// the browser send it with their requests. secure in production: only sent over https.
const sessionCookieOptions: CookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
};

// Signs the user in: the token goes in the cookie, the user (without password) in the response.
const startSession = (res: Response, user: User & { password?: string }) => {
    res.cookie(SESSION_COOKIE, signToken(user), { ...sessionCookieOptions, maxAge: SESSION_MAX_AGE_MS });
    const { password: _password, ...safeUser } = user;
    res.status(200).json({ success: true, data: safeUser, error: null });
};

// Saves a new 6-digit token and emails the verification link. false = the email couldn't be sent.
const emailVerificationLink = async (user: User) => {
    try {
        const token = await saveVerificationToken(user.email);
        await sendVerificationEmail(user.firstName, user.email, token);
        return true;
    } catch (error) {
        console.log("Could not send the verification email", error);
        return false;
    }
};

// POST /auth/signup
export const signUp = async (req: Request, res: Response) => {
    const data = req.body;

    const checkUser = await getUserByEmail(data.email);
    if (checkUser) {
        res.status(409).json({ success: false, error: "User already exists. Login instead" });
        return;
    }

    const hashedPassword = await bcrypt.hash(data.password, BCRYPT_ROUNDS);

    const user =
        data.role === "manager"
            ? await prisma.manager.create({ data: { ...data, password: hashedPassword } })
            : await prisma.tenant.create({ data: { ...data, password: hashedPassword } });

    // if the email doesn't go out, the account is still created: the user can ask for a new
    // link on the resend-verification-email page
    const emailSent = await emailVerificationLink(user);

    res.status(201).json({ success: true, data: { emailSent }, error: null });
};

// POST /auth/manual-signin
export const manualSignIn = async (req: Request, res: Response) => {
    const { email, password } = req.body;

    const user = await getUserByEmail(email);
    if (!user) {
        res.status(404).json({ success: false, error: "Invalid email: User not found" });
        return;
    }

    const checkPassword = await bcrypt.compare(password, user.password);
    if (!checkPassword) {
        res.status(401).json({ success: false, error: "Invalid password" });
        return;
    }

    if (!user.emailVerified) {
        res.status(401).json({ success: false, error: "Email not verified" });
        return;
    }

    startSession(res, user);
};

// POST /auth/google-signin { credential }: the ID token from Google's sign-in button.
// Only works for an account that signed up with the same email and verified it.
export const GoogleSignIn = async (req: Request, res: Response) => {
    const email = await getGoogleEmail(req.body.credential);

    const user = await getUserByEmail(email);
    if (!user) {
        res.status(404).json({ success: false, error: "Invalid email: Trying using the email used for sign up" });
        return;
    }

    if (!user.emailVerified) {
        res.status(401).json({ success: false, error: "Email not verified" });
        return;
    }

    startSession(res, user);
};

// GET or POST /auth/user: the signed-in user (from the token), without the password
export const getAuthUser = async (req: Request, res: Response) => {
    const user =
        req.role === "manager"
            ? await prisma.manager.findUnique({ where: { id: req.userId } })
            : await prisma.tenant.findUnique({ where: { id: req.userId } });

    if (!user) {
        res.status(403).json({ success: false, data: null, error: "User not authenticated" });
        return;
    }

    res.status(200).json({ success: true, data: user, error: null });
};

// POST /auth/email/send-verification-link { email }: a new link (the old one expired or got lost)
export const sendEmailVerificationLink = async (req: Request, res: Response) => {
    const user = await getUserByEmail(req.body.email);
    if (!user) {
        res.status(404).json({ success: false, error: "Invalid email: User not found" });
        return;
    }

    if (user.emailVerified) {
        res.status(400).json({ success: false, error: "Email already verified. Proceed to login" });
        return;
    }

    if (!(await emailVerificationLink(user))) {
        res.status(502).json({ success: false, error: "Email verification not sent, try again" });
        return;
    }

    res.status(201).json({ success: true, error: null });
};

// POST /auth/email/verify-email-verification-token { email, token }: from the link in the email
export const verifyEmailVerificationToken = async (req: Request, res: Response) => {
    const { email, token } = req.body;

    const user = await getUserByEmail(email);
    if (!user) {
        res.status(404).json({ success: false, error: "Invalid User" });
        return;
    }

    const result = await checkVerificationToken(email, token);
    if (result === "not-found") {
        res.status(404).json({ success: false, error: "Invalid User" });
        return;
    }
    if (result === "wrong") {
        res.status(403).json({ success: false, error: "Invalid User token" });
        return;
    }
    if (result === "expired") {
        res.status(403).json({ success: false, error: "Token expired" });
        return;
    }
    if (result === "too-many-attempts") {
        res.status(403).json({ success: false, error: "Too many wrong attempts. Request a new verification link" });
        return;
    }

    await prisma.$transaction(async (tx) => {
        await updateUserByEmail(tx, user.role, email, { emailVerified: true });
        await tx.verificationCode.delete({ where: { email } });
    });

    res.status(200).json({ success: true, error: null });
};

// POST /auth/email/send-forget-password-otp { email }
export const sendForgetPasswordOTP = async (req: Request, res: Response) => {
    const user = await getUserByEmail(req.body.email);
    if (!user) {
        res.status(404).json({ success: false, error: "Invalid email: User not found" });
        return;
    }

    try {
        const token = await saveVerificationToken(user.email);
        await sendForgetPasswordOtpEmail(user.firstName, user.email, token);
    } catch (error) {
        console.log("Could not send the OTP email", error);
        res.status(502).json({ success: false, error: "OTP not sent, try again" });
        return;
    }

    res.status(201).json({ success: true, error: null });
};

// The OTP has been checked: this short-lived token lets the user set a new password once.
// It's signed with the current password hash too, so it stops working after the password changes.
const resetSecret = (passwordHash: string) => `${JWT_SECRET}:${passwordHash}`;

// POST /auth/email/verify-forget-password-token { email, token }
export const verifyForgetPasswordToken = async (req: Request, res: Response) => {
    const { email, token } = req.body;

    const user = await getUserByEmail(email);
    if (!user) {
        res.status(404).json({ success: false, error: "Invalid OTP" });
        return;
    }

    const result = await checkVerificationToken(email, token);
    if (result === "not-found" || result === "wrong") {
        res.status(404).json({ success: false, error: "Invalid OTP" });
        return;
    }
    if (result === "expired") {
        res.status(403).json({ success: false, error: "OTP expired" });
        return;
    }
    if (result === "too-many-attempts") {
        res.status(403).json({ success: false, error: "Too many wrong attempts. Request a new OTP" });
        return;
    }

    await prisma.verificationCode.delete({ where: { email } });

    const resetToken = jwt.sign({ email, purpose: "password-reset" }, resetSecret(user.password), {
        expiresIn: `${PASSWORD_RESET_MINUTES}m`,
    });

    res.status(200).json({ success: true, data: { resetToken }, error: null });
};

// POST /auth/change-password { email, password, resetToken }
export const changePassword = async (req: Request, res: Response) => {
    const { email, password, resetToken } = req.body;

    const checkUser = await getUserByEmail(email);
    if (!checkUser) {
        res.status(404).json({ success: false, error: "Invalid email: User not found" });
        return;
    }

    try {
        const decoded = jwt.verify(resetToken, resetSecret(checkUser.password)) as { email?: string; purpose?: string };
        if (decoded.email !== email || decoded.purpose !== "password-reset") throw new Error("wrong reset token");
    } catch {
        res.status(403).json({ success: false, error: "OTP verification expired. Request a new OTP" });
        return;
    }

    const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);
    await updateUserByEmail(prisma, checkUser.role, email, { password: hashedPassword });

    res.status(201).json({ success: true, error: null });
};

// POST /auth/logout: removes the session cookie
export const logout = async (_req: Request, res: Response) => {
    res.clearCookie(SESSION_COOKIE, sessionCookieOptions);
    res.status(200).json({ success: true, error: null });
};
