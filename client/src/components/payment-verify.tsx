"use client";

import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import useVerifyPayment from "@/hooks/payments/useVerifyPayment";
import { getErrorMessage } from "@/utils/error-handler";
import type { PaymentType } from "@/utils/types";

// Paystack sends the user back to /payment/verify/<type>?reference=...
// The API asks Paystack what happened (the browser's word is never taken for it).
export function PaymentVerify({ type }: { type: PaymentType }) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const reference = searchParams.get("reference") ?? searchParams.get("trxref");
    const { mutate: verifyPayment } = useVerifyPayment();
    const sent = useRef(false);

    useEffect(() => {
        if (sent.current) return;
        sent.current = true;

        const errorPage = type === "property" ? "/payment/error/property" : "/payment/error";
        if (!reference) {
            router.replace(`${errorPage}?message=${encodeURIComponent("Payment reference missing")}`);
            return;
        }

        verifyPayment(reference, {
            onSuccess: ({ data }) => {
                if (data.paymentStatus === "Paid") {
                    router.replace(
                        type === "property"
                            ? "/payment/success/property"
                            : `/payment/success?propertyId=${data.propertyId ?? ""}`
                    );
                    return;
                }
                const message = data.paymentStatus === "Pending" ? "Payment not completed" : "Payment failed";
                const details = type === "property" ? `&ref=${data.reference}&pId=${data.propertyId ?? ""}` : "";
                router.replace(`${errorPage}?message=${encodeURIComponent(message)}${details}`);
            },
            onError: (err) => {
                router.replace(`${errorPage}?message=${encodeURIComponent(getErrorMessage(err))}&ref=${reference}`);
            },
        });
    }, [reference, type, router, verifyPayment]);

    return (
        <div className="flex h-[60vh] flex-col justify-center items-center gap-3">
            <div className="font-semibold tracking-wide block mt-3 transform animate-bounce"> <span className="text-3xl">O</span><span className="text-2xl">w</span><span className="text-xl">n</span><span className="text-sm text-secondary-800">ers</span> </div>
            <div className="text-sm text-primary-600">Confirming your payment...</div>
        </div>
    );
}
