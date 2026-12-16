"use client"
import { Suspense, useEffect, useRef } from 'react'
import { useSearchParams } from 'next/navigation';

import useVerifyEmail from '@/hooks/auth/useVerifyEmail';

// The link in the verification email: /verify-email?token=...&email=...
function VerifyEmail() {
    const searchParams = useSearchParams();
    const token = searchParams.get("token") ?? "";
    const email = searchParams.get("email") ?? "";

    const { mutate: verifyEmail, isPending } = useVerifyEmail()
    const sent = useRef(false)

    useEffect(() => {
        // once only (React strict mode runs effects twice in development)
        if (sent.current) return
        sent.current = true
        verifyEmail({ email, token })
    }, [verifyEmail, email, token]);

    return (
        <div className="flex h-screen justify-center items-center bg-primary-100">
            {isPending && (<div className="font-semibold tracking-wide block mt-3 transform animate-bounce"> <span className="text-3xl">O</span><span className="text-2xl">w</span><span className="text-xl">n</span><span className="text-sm text-secondary-800">ers</span> </div>)}
        </div>
    )
}

export default function Page() {
    return (
        <Suspense>
            <VerifyEmail />
        </Suspense>
    )
}
