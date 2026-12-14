import { randomUUID } from "node:crypto";
import type { Request, Response } from "express";
import type { Payment } from "@prisma/client";
import { z } from "zod";

import { APPLICATION_FEE, CLIENT_URL, PROPERTY_FEE } from "../constants.js";
import {
    initializePayment,
    isValidPaystackSignature,
    toKobo,
    verifyPayment,
    type PaystackTransaction,
} from "../helpers/paystack.js";
import { applicationValidation } from "../validations.js";
import { createError, prisma } from "../utils.js";

// Two payments:
//   "property":    a manager pays PROPERTY_FEE so a new property shows in search
//   "application": a tenant pays APPLICATION_FEE to apply for a property
//
// 1. POST /payments                 saves the payment as Pending and gives back Paystack's checkout link
// 2. the user pays on Paystack, which sends them to CLIENT_URL/payment/verify/<type>?reference=...
// 3. PUT /payments/update-status    asks Paystack if it was paid; if so, publishes the property
//                                   or creates the application
// The webhook (POST /payments/paystack-webhook) does step 3 too, in case the user never comes back.

const startPayment = async (input: {
    type: "property" | "application";
    email: string;
    amount: number;
    userId: number;
    propertyId: number;
    metadata?: Record<string, unknown>;
}) => {
    const reference = `${input.type === "property" ? "ppty" : "appl"}-${randomUUID()}`;

    await prisma.payment.create({
        data: {
            type: input.type,
            email: input.email,
            amount: input.amount,
            reference,
            paymentStatus: "Pending",
            userId: input.userId,
            propertyId: input.propertyId,
            ...(input.metadata ? { metadata: input.metadata as object } : {}),
        },
    });

    try {
        const paystack = await initializePayment({
            email: input.email,
            amountInNaira: input.amount,
            reference,
            callbackUrl: `${CLIENT_URL}/payment/verify/${input.type}`,
        });
        return {
            reference,
            amount: input.amount,
            email: input.email,
            authorization_url: paystack.authorization_url,
            access_code: paystack.access_code,
        };
    } catch (error) {
        await prisma.payment.update({ where: { reference }, data: { paymentStatus: "Failed" } });
        throw error;
    }
};

// POST /payments
//   manager: { type: "property", propertyId }  (a new property, or "retry payment" on a pending one)
//   tenant:  { type: "application", propertyId, name, email, phoneNumber, message }
export const savePayment = async (req: Request, res: Response) => {
    const body = req.body;

    if (body.type === "property") {
        if (req.role !== "manager") throw createError(403, "Only managers can pay to list a property");

        const property = await prisma.property.findFirst({
            where: { id: body.propertyId, managerId: req.userId, deleteStatus: false },
        });
        if (!property) throw createError(404, "Property not found");
        if (!property.pendingStatus) throw createError(409, "This property is already paid for");

        const data = await startPayment({
            type: "property",
            email: req.email,
            amount: PROPERTY_FEE,
            userId: req.userId,
            propertyId: property.id,
        });
        res.status(201).json({ success: true, data, error: null });
        return;
    }

    if (req.role !== "tenant") throw createError(403, "Only tenants can apply for a property");

    const property = await prisma.property.findFirst({
        where: { id: body.propertyId, deleteStatus: false, pendingStatus: false, activeStatus: true },
    });
    if (!property) throw createError(404, "Property not found");

    const alreadyApplied = await prisma.application.count({
        where: { propertyId: property.id, tenantId: req.userId, status: { in: ["Pending", "Approved"] } },
    });
    if (alreadyApplied) throw createError(409, "You have already applied for this property");

    const { name, email, phoneNumber, message } = body;
    const data = await startPayment({
        type: "application",
        email,
        amount: APPLICATION_FEE,
        userId: req.userId,
        propertyId: property.id,
        // the form is kept with the payment and turned into the application once it's paid
        metadata: { name, email, phoneNumber, message: message ?? null },
    });
    res.status(201).json({ success: true, data, error: null });
};

const formSchema = applicationValidation.extend({ message: z.string().nullish() });

// Applies what Paystack says about a payment. Safe to run more than once for the same payment
// (the webhook and update-status can both arrive): the row is locked and a Paid one is skipped.
export async function confirmPayment(transaction: PaystackTransaction) {
    if (transaction.status !== "success") {
        // "failed" = the bank said no. Others (abandoned, ongoing, pending) may still finish.
        if (transaction.status === "failed") {
            await prisma.payment.updateMany({
                where: { reference: transaction.reference, paymentStatus: "Pending" },
                data: { paymentStatus: "Failed" },
            });
        }
        return;
    }

    await prisma.$transaction(async (tx) => {
        const [locked] = await tx.$queryRaw<{ id: number }[]>`
          SELECT id FROM "Payment" WHERE reference = ${transaction.reference} FOR UPDATE`;
        if (!locked) return; // not one of ours

        const payment = await tx.payment.findUniqueOrThrow({ where: { id: locked.id } });
        if (payment.paymentStatus === "Paid") return; // already done

        const paidAt = transaction.paid_at ? new Date(transaction.paid_at) : new Date();

        // paid, but not the amount asked for (someone changed the checkout): don't publish or
        // apply, and don't call it Paid. The note helps whoever refunds it.
        if (transaction.amount !== toKobo(payment.amount) || transaction.currency !== "NGN") {
            console.log("Payment amount mismatch", payment.reference, transaction.amount, transaction.currency);
            const metadata = typeof payment.metadata === "object" && payment.metadata && !Array.isArray(payment.metadata) ? payment.metadata : {};
            await tx.payment.update({
                where: { id: payment.id },
                data: {
                    paymentStatus: "Failed",
                    paidAt,
                    metadata: { ...metadata, amountMismatch: { paidKobo: transaction.amount, currency: transaction.currency } },
                },
            });
            return;
        }

        await tx.payment.update({ where: { id: payment.id }, data: { paymentStatus: "Paid", paidAt } });
        if (!payment.propertyId) return;

        if (payment.type === "property") {
            await tx.property.updateMany({
                where: { id: payment.propertyId, managerId: payment.userId },
                data: { pendingStatus: false },
            });
            return;
        }

        const form = formSchema.safeParse(payment.metadata);
        if (!form.success) {
            console.log("Application payment without a valid form", payment.reference);
            return;
        }
        const application = await tx.application.create({
            data: {
                applicationDate: new Date(),
                status: "Pending",
                propertyId: payment.propertyId,
                tenantId: payment.userId,
                name: form.data.name,
                email: form.data.email,
                phoneNumber: form.data.phoneNumber,
                message: form.data.message ?? null,
            },
        });
        await tx.payment.update({
            where: { id: payment.id },
            data: { metadata: { ...form.data, applicationId: application.id } },
        });
    });
}

const toPaymentResponse = (payment: Payment) => {
    const metadata = (payment.metadata ?? {}) as { applicationId?: number };
    return {
        reference: payment.reference,
        type: payment.type,
        amount: payment.amount,
        paymentStatus: payment.paymentStatus,
        propertyId: payment.propertyId,
        applicationId: metadata.applicationId ?? null,
        paidAt: payment.paidAt,
    };
};

// PUT /payments/update-status { reference }: the user is back from Paystack.
// Paystack is asked what happened; the browser's word is never taken for it.
export const updatePaymentStatus = async (req: Request, res: Response) => {
    const payment = await prisma.payment.findUnique({ where: { reference: req.body.reference } });
    const expectedType = req.role === "manager" ? "property" : "application";
    if (!payment || payment.userId !== req.userId || payment.type !== expectedType) {
        res.status(404).json({ success: false, error: "Payment not found" });
        return;
    }

    if (payment.paymentStatus !== "Paid") {
        await confirmPayment(await verifyPayment(payment.reference));
    }

    const latest = await prisma.payment.findUniqueOrThrow({ where: { id: payment.id } });
    res.status(200).json({ success: true, data: toPaymentResponse(latest), error: null });
};

// POST /payments/paystack-webhook (called by Paystack, not the browser)
// Set the webhook URL in Paystack: Settings > API Keys & Webhooks.
export const paystackWebhook = async (req: Request, res: Response) => {
    if (!isValidPaystackSignature(req.rawBody, req.get("x-paystack-signature"))) {
        res.status(401).json({ success: false, error: "Invalid signature" });
        return;
    }

    // the signature proves Paystack sent this body, so its data can be used as is
    const event = req.body as { event?: string; data?: PaystackTransaction };
    if (event.event === "charge.success" && typeof event.data?.reference === "string") {
        await confirmPayment(event.data);
    }

    res.status(200).json({ success: true, error: null });
};
