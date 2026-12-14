import { redirect } from "next/navigation";
import { updatePaymentStatus } from "@/lib/actions/payment";
import { updatePropertyStatus } from "@/lib/actions/property";
import { cookies } from "next/headers";


interface PageProps {
    searchParams: Promise<{ reference?: string }>;
}

export default async function SuccessPage({ searchParams }: PageProps) {
    const { reference } = await searchParams;

    if (!reference) {
        redirect("/payment/error")
    }

    const cookieStore = await cookies();
    const paymentDetails = cookieStore.get('paymentDetails');

    const { propertyId, ref } = JSON.parse(paymentDetails?.value || "")

    if (reference !== "reference") {
        // Verify the real status directly with Paystack's server
        const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
            headers: {
                Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
            },
        });

        const paymentData = await response.json();

        // Paystack will return data.data.status as 'success', 'failed', or 'abandoned'
        if (paymentData?.status && paymentData?.data?.status === "success") {

            const update = await updatePaymentStatus(reference, paymentData.data.status)

            if (update.success) {
                const pro = await updatePropertyStatus(propertyId)

                if (!pro.success) {
                    redirect(`/payment/error?message=Failed to update property status&ref=${ref}&pId=${propertyId}`)
                    return
                }
            }
            else {
                redirect(`/payment/error?message=Failed to update payment status&ref=${ref}&pId=${propertyId}`)
            }

            redirect("/payment/success/property")
        }
    }
    else {
        await updatePaymentStatus(ref, "Failed")
        redirect(`/payment/error/property?message=Payment Cancled`)
    }

}