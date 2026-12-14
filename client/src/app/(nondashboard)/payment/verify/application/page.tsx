import { Suspense } from "react";

import { PaymentVerify } from "@/components/payment-verify";

export default function Page() {
    return (
        <Suspense>
            <PaymentVerify type="application" />
        </Suspense>
    );
}
