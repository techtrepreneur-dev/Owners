"use client"
import { useEffect, useState } from 'react'
import { EyeClosedIcon, EyeIcon, File, Loader2, } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import AuthShell from '@/components/auth/AuthShell'
import useChangePassword from '@/hooks/auth/useChangePassword'
import { usePasswordResetStore } from '@/store/auth/usePasswordResetStore'
import { changePasswordSchema, type ChangePasswordFormValues } from '@/validations/auth-validation'

export default function Page() {

    const router = useRouter()
    const email = usePasswordResetStore((s) => s.email)
    const resetToken = usePasswordResetStore((s) => s.resetToken)
    const { mutate: changePassword, isPending: isLoading } = useChangePassword()

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const { register, handleSubmit, formState: { errors } } = useForm<ChangePasswordFormValues>({
        resolver: zodResolver(changePasswordSchema),
        defaultValues: { password: "", confirmPassword: "" },
    })

    // only reachable after the OTP is verified; a refresh starts the reset again
    useEffect(() => {
        if (!email || !resetToken) router.replace("/forget-password")
    }, [email, resetToken, router])

    const onSubmit = ({ password }: ChangePasswordFormValues) => {
        if (email && resetToken) changePassword({ email, password, resetToken })
    }

    return (
        <AuthShell title="Choose a new password" subtitle={"You'll use it the next time you sign in."}>
                            <form onSubmit={handleSubmit(onSubmit)} className='w-full'>
                                <div className="mb-5">
                                    <label className="block text-primary-700 font-medium mb-1">
                                        Email
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="email"
                                            value={email ?? ""}
                                            readOnly
                                            className="h-12 w-full rounded-xl border border-primary-300 bg-primary-100 px-4 outline-none"
                                        />
                                    </div>
                                </div>

                                {/* Password */}
                                <div className="mb-3">
                                    <label htmlFor="password" className="block text-gray-700 mb-1">
                                        Password
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            {...register("password")}
                                            placeholder="Enter Password"
                                            className="h-12 w-full rounded-xl border border-primary-300 px-4 outline-none transition placeholder:text-primary-500 focus:border-primary-700 focus:ring-3 focus:ring-secondary-800/40"
                                            required
                                        />
                                        <button
                                            type="button"
                                            className="absolute right-3 top-1/2 transform -translate-y-1/2"
                                            onClick={() => setShowPassword(!showPassword)}
                                        >
                                            {showPassword ? (
                                                <EyeClosedIcon className="h-5 w-5 text-gray-400" />
                                            ) : (
                                                <EyeIcon className="h-5 w-5 text-gray-400" />
                                            )}
                                        </button>
                                    </div>
                                    <p className="text-xs text-red-500 font-semiboldy">{errors.password?.message}</p>
                                    <p className="text-xs text-gray-500 mt-1">
                                        8 or more characters, with a capital letter and a number
                                    </p>
                                </div>

                                {/* Confirm Password */}
                                <div>
                                    <label htmlFor="confirmPassword" className="block text-gray-700 mb-1">
                                        Confirm Password
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showConfirmPassword ? "text" : "password"}
                                            {...register("confirmPassword")}
                                            placeholder="Enter Confirm Password"
                                            className="h-12 w-full rounded-xl border border-primary-300 px-4 outline-none transition placeholder:text-primary-500 focus:border-primary-700 focus:ring-3 focus:ring-secondary-800/40"
                                            required
                                        />
                                        <button
                                            type="button"
                                            className="absolute right-3 top-1/2 transform -translate-y-1/2"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        >
                                            {showConfirmPassword ? (
                                                <EyeClosedIcon className="h-5 w-5 text-gray-400" />
                                            ) : (
                                                <EyeIcon className="h-5 w-5 text-gray-400" />
                                            )}
                                        </button>
                                    </div>
                                    <p className="text-xs text-red-500 font-semiboldy">{errors.confirmPassword?.message}</p>
                                </div>


                                <div className='flex justify-center mt-5'>
                                    <button disabled={isLoading} className='flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-secondary-800 font-bold text-primary-800 transition-colors hover:bg-secondary-600 disabled:opacity-60'>{isLoading ? <Loader2 className='transform animate-spin' /> : <>Save <File className='size-4' /></>}  </button>
                                </div>
                            </form>
        </AuthShell>
    )
}
