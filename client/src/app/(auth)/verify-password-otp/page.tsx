"use client"
import { useEffect } from 'react'
import { Loader2, Lock, } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import AuthShell from '@/components/auth/AuthShell'
import useVerifyForgetPasswordOtp from '@/hooks/auth/useVerifyForgetPasswordOtp'
import { usePasswordResetStore } from '@/store/auth/usePasswordResetStore'
import { otpSchema, type OtpFormValues } from '@/validations/auth-validation'

export default function Page() {

    const router = useRouter()
    const email = usePasswordResetStore((s) => s.email)
    const { mutate: verifyOtp, isPending: isLoading } = useVerifyForgetPasswordOtp()
    const { register, handleSubmit, formState: { errors } } = useForm<OtpFormValues>({
        resolver: zodResolver(otpSchema),
        defaultValues: { otp: "" },
    })

    // the email comes from the previous step; without it (e.g. after a refresh) start again
    useEffect(() => {
        if (!email) router.replace("/forget-password")
    }, [email, router])

    const onSubmit = ({ otp }: OtpFormValues) => {
        if (email) verifyOtp({ email, token: otp })
    }

    return (
        <AuthShell title="Enter your code" subtitle={<>We sent a 6-digit code to {email ? <span className="font-bold text-primary-700 break-all">{email}</span> : "your email"}.</>}>
                            <form onSubmit={handleSubmit(onSubmit)} className='w-full'>
                                <div className="mb-5">
                                    <label className="block text-primary-700 font-semibold mb-1">
                                        OTP
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            maxLength={6}
                                            {...register("otp")}
                                            className="h-14 w-full rounded-xl border border-primary-300 px-4 text-center text-2xl font-bold tracking-[0.5em] outline-none transition focus:border-primary-700 focus:ring-3 focus:ring-secondary-800/40"
                                            required
                                        />
                                        <p className="text-xs text-red-500 font-semiboldy">{errors.otp?.message}</p>
                                    </div>
                                </div>
                                <div className='flex justify-center'>
                                    <button disabled={isLoading} className='flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-secondary-800 font-bold text-primary-800 transition-colors hover:bg-secondary-600 disabled:opacity-60'>{isLoading ? <Loader2 className='transform animate-spin' /> : <>Verify <Lock className='size-4' /></>}  </button>
                                </div>
                            </form>
        </AuthShell>
    )
}
