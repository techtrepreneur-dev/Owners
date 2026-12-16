"use client"
import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Loader2, MailCheck, SendIcon } from 'lucide-react'

import AuthShell from '@/components/auth/AuthShell'
import useSendVerificationLink from '@/hooks/auth/useSendVerificationLink'

const RESEND_WAIT_SECONDS = 60

// Sign-up ends here: /check-email?email=... (in the URL so a page refresh keeps it)
function CheckEmail() {
    const email = useSearchParams().get("email") ?? ""

    const { mutate: sendLink, isPending: isLoading } = useSendVerificationLink()
    // an email has just gone out when this page opens
    const [secondsLeft, setSecondsLeft] = useState(RESEND_WAIT_SECONDS)

    useEffect(() => {
        if (secondsLeft <= 0) return
        const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000)
        return () => clearTimeout(timer)
    }, [secondsLeft])

    const resend = () => sendLink({ email }, { onSuccess: () => setSecondsLeft(RESEND_WAIT_SECONDS) })

    return (
        <div>
            <span className="mb-6 flex size-16 items-center justify-center rounded-2xl bg-secondary-800 text-primary-800"><MailCheck className="size-8" /></span>
            <p className="mb-4">
                We sent a verification link to {email ? <span className="font-bold break-all">{email}</span> : "your email address"}.
                Click the link to verify your account, then sign in.
            </p>
            <p className="mb-7 text-sm text-muted-foreground">The link expires in 1 hour. If you can&apos;t find the email, check your spam folder.</p>

            {email ? (
                <button
                    type="button"
                    onClick={resend}
                    disabled={isLoading || secondsLeft > 0}
                    className='flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-secondary-800 font-bold text-primary-800 transition-colors hover:bg-secondary-600 disabled:cursor-not-allowed disabled:bg-primary-200 disabled:text-primary-600'
                >
                    {isLoading
                        ? <Loader2 className='animate-spin' />
                        : secondsLeft > 0
                            ? `Resend email in ${secondsLeft}s`
                            : <>Resend email <SendIcon className='size-4' /></>}
                </button>
            ) : (
                <Link href="/resend-verification-email" className="text-sm font-semibold underline">Request a new link</Link>
            )}

            <div className="mt-7 flex flex-wrap justify-between gap-x-5 gap-y-2 text-sm">
                <Link href="/signin" className="font-semibold underline">Go to sign in</Link>
                <Link href="/signup" className="font-semibold underline">Wrong email? Sign up again</Link>
            </div>
        </div>
    )
}

export default function Page() {
    return (
        <AuthShell title="Check your email">
            {/* CheckEmail reads ?email= */}
            <Suspense>
                <CheckEmail />
            </Suspense>
        </AuthShell>
    )
}
