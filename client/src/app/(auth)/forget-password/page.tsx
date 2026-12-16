"use client"
import { Loader2, SendIcon } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import AuthShell from '@/components/auth/AuthShell'
import useSendForgetPasswordOtp from '@/hooks/auth/useSendForgetPasswordOtp'
import { emailSchema, type EmailFormValues } from '@/validations/auth-validation'

export default function Page() {

    const { mutate: sendOtp, isPending: isLoading } = useSendForgetPasswordOtp()
    const { register, handleSubmit, formState: { errors } } = useForm<EmailFormValues>({
        resolver: zodResolver(emailSchema),
        defaultValues: { email: "" },
    })

    return (
        <AuthShell title="Forgot your password?" subtitle={"Enter your email and we'll send you a 6-digit code."}>
                            <form onSubmit={handleSubmit((values) => sendOtp(values))} className='w-full'>
                                <div className="mb-5">
                                    <label className="block text-primary-700 font-medium mb-1">
                                        Email
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="email"
                                            {...register("email")}
                                            placeholder="you@example.com"
                                            className="h-12 w-full rounded-xl border border-primary-300 px-4 outline-none transition placeholder:text-primary-500 focus:border-primary-700 focus:ring-3 focus:ring-secondary-800/40"
                                            required
                                        />
                                        <p className="text-xs text-red-500 font-semiboldy">{errors.email?.message}</p>
                                    </div>
                                </div>
                                <div className='flex justify-center'>
                                    <button disabled={isLoading} className='flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-secondary-800 font-bold text-primary-800 transition-colors hover:bg-secondary-600 disabled:opacity-60'>{isLoading ? <Loader2 className='transform animate-spin' /> : <>Send <SendIcon className='size-4' /></>}  </button>
                                </div>
                            </form>
        </AuthShell>
    )
}
