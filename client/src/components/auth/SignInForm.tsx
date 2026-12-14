"use client"

import { useState } from "react"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { EyeClosedIcon, EyeIcon, Loader2 } from "lucide-react"

import GoogleLoginButton from "./GoogleLoginButton"
import useSignIn from "@/hooks/auth/useSignIn"
import { signInSchema, type SignInFormValues } from "@/validations/auth-validation"

export default function SignInForm() {
    const [showPassword, setShowPassword] = useState(false);
    const { mutate: signIn, isPending } = useSignIn()

    const { register, handleSubmit, formState: { errors } } = useForm<SignInFormValues>({
        resolver: zodResolver(signInSchema),
        defaultValues: { email: "", password: "", rememberMe: false },
    })

    // rememberMe is UI only: the session lasts a day either way
    const onSubmit = ({ email, password }: SignInFormValues) => signIn({ email, password })

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="sand-500 shadow-lg p-5 rounded-2xl">
            <div className="flex justify-end my-2">
                <GoogleLoginButton />
            </div>
            <div className="mb-3">
                <label className="block text-primary-700 font-medium mb-1">
                    Email
                </label>
                <div className="relative">
                    <input
                        type="email"
                        {...register("email")}
                        placeholder="youremail@gail.com"
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-secondary-800"
                        required
                    />
                    <p className="text-xs text-red-500 font-semiboldy">{errors.email?.message}</p>
                </div>
            </div>

            {/* Password */}
            <div className="mb-3">
                <label htmlFor="password" className="block text-gray-700 mb-1">
                    Password
                </label>
                <div className="relative">
                    <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        {...register("password")}
                        placeholder="Enter Password"
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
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
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between mt-4">
                <div className="flex items-center">
                    <input
                        type="checkbox"
                        id="rememberMe"
                        {...register("rememberMe")}
                        className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                    />
                    <label htmlFor="rememberMe" className="ml-2 block text-sm text-gray-700">
                        Remember me
                    </label>
                </div>
                <div>
                    <Link href="/forget-password" className="text-sm text-green-700 hover:text-green-800">
                        Forgot Password?
                    </Link>
                </div>
            </div>

            {/* Submit Button */}
            <button
                disabled={isPending}
                type="submit"
                className="w-full bg-secondary-800 flex justify-center items-center text-white py-2 px-4 rounded-md hover:bg-secondary-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors duration-300 mt-6"
            >
                {isPending ? <Loader2 className="transform animate-spin" /> : "Sign In"}
            </button>


            {/* Login Link */}
            <div className="text-center mt-6">
                <p className="text-gray-600">
                    Dont have an account?{' '}
                    <Link href="/signup" className="text-green-700 hover:text-green-800">
                        Sign Up
                    </Link>
                </p>
            </div>
        </form>
    )
}
