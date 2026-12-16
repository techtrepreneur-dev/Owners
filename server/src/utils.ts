import { Prisma, PrismaClient } from "@prisma/client";

// One Prisma client for the whole server.
// The password column is left out of every query unless a query asks for it
// (only sign-in and password changes do), so it can never end up in a response.
export const prisma = new PrismaClient({
    omit: {
        tenant: { password: true },
        manager: { password: true },
    },
});

export type Tx = Prisma.TransactionClient;

// An Error the error handler turns into: res.status(status).json({ success: false, error: message })
export type HttpError = Error & { status: number };

export function createError(status: number, message: string): HttpError {
    const error = new Error(message) as HttpError;
    error.status = status;
    return error;
}

// Finds the account (manager or tenant) for an email, password included.
export async function getUserByEmail(email: string) {
    const checkManager = await prisma.manager.findUnique({
        where: { email },
        omit: { password: false },
    });
    if (checkManager) return checkManager;

    const checkTenant = await prisma.tenant.findUnique({
        where: { email },
        omit: { password: false },
    });
    if (checkTenant) return checkTenant;

    return null;
}

// Sets fields on whichever table the account is in.
export async function updateUserByEmail(
    db: Tx | typeof prisma,
    role: string,
    email: string,
    data: { emailVerified?: boolean; password?: string },
) {
    if (role === "manager") return db.manager.update({ where: { email }, data });
    return db.tenant.update({ where: { email }, data });
}
