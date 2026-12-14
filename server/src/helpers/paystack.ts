import { createHmac, timingSafeEqual } from "node:crypto";

import { PAYSTACK_SECRET_KEY } from "../constants.js";
import { createError } from "../utils.js";

// Paystack's API with fetch. Docs: https://paystack.com/docs/api/transaction/

const PAYSTACK_API = "https://api.paystack.co";

// what Paystack says about a payment (only the fields used here)
export type PaystackTransaction = {
    // success | failed | abandoned | ongoing | pending | reversed ...
    status: string;
    reference: string;
    amount: number; // kobo
    currency: string;
    paid_at: string | null;
};

async function paystackRequest<T>(path: string, init?: RequestInit): Promise<T> {
    if (!PAYSTACK_SECRET_KEY) throw createError(503, "Payments aren't set up yet. Try again later");

    const response = await fetch(`${PAYSTACK_API}${path}`, {
        ...init,
        headers: { Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`, "Content-Type": "application/json" },
    });
    const body = (await response.json().catch(() => null)) as { status?: boolean; message?: string; data?: T } | null;

    if (!response.ok || !body?.status) {
        console.log("Paystack request failed:", path, response.status, body?.message);
        throw createError(502, "Server error initializing payment: Try again");
    }
    return body.data as T;
}

// Starts a payment. The user pays on authorization_url; Paystack then sends them to callbackUrl?reference=...
export function initializePayment(input: { email: string; amountInNaira: number; reference: string; callbackUrl: string }) {
    return paystackRequest<{ authorization_url: string; access_code: string; reference: string }>("/transaction/initialize", {
        method: "POST",
        body: JSON.stringify({
            email: input.email,
            amount: toKobo(input.amountInNaira),
            currency: "NGN",
            reference: input.reference,
            callback_url: input.callbackUrl,
        }),
    });
}

// Asks Paystack what really happened to a payment (the browser is never trusted for this).
export function verifyPayment(reference: string) {
    return paystackRequest<PaystackTransaction>(`/transaction/verify/${encodeURIComponent(reference)}`);
}

// Webhooks: Paystack signs the raw body with the secret key (HMAC SHA512) in x-paystack-signature.
export function isValidPaystackSignature(rawBody: Buffer | undefined, signature: string | undefined) {
    if (!rawBody || !signature || !PAYSTACK_SECRET_KEY) return false;
    const expected = createHmac("sha512", PAYSTACK_SECRET_KEY).update(rawBody).digest("hex");
    if (expected.length !== signature.length) return false;
    return timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export const toKobo = (naira: number) => Math.round(naira * 100);
