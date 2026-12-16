"use client"

import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { Field, inputClass, PasswordInput, SubmitButton } from "./fields"
import GoogleLoginButton from "./GoogleLoginButton"
import useSignIn from "@/hooks/auth/useSignIn"
import { signInSchema, type SignInFormValues } from "@/validations/auth-validation"

export default function SignInForm() {
    const { mutate: signIn, isPending } = useSignIn()

    const { register, handleSubmit, formState: { errors } } = useForm<SignInFormValues>({
        resolver: zodResolver(signInSchema),
        defaultValues: { email: "", password: "", rememberMe: false },
    })

    // rememberMe is UI only: the session lasts a day either way
    const onSubmit = ({ email, password }: SignInFormValues) => signIn({ email, password })

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Field id="email" label="Email" error={errors.email?.message}>
                <input id="email" type="email" autoComplete="email" {...register("email")} placeholder="you@example.com" className={inputClass} required />
            </Field>

            <Field id="password" label="Password" error={errors.password?.message}>
                <PasswordInput id="password" autoComplete="current-password" {...register("password")} placeholder="Enter your password" required />
            </Field>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between text-sm">
                <label className="flex cursor-pointer items-center gap-2 font-semibold">
                    <input type="checkbox" {...register("rememberMe")} className="size-4 accent-primary-700" />
                    Remember me
                </label>
                <Link href="/forget-password" className="font-bold underline-offset-4 hover:underline">Forgot password?</Link>
            </div>

            <SubmitButton isPending={isPending}>Sign In</SubmitButton>

            {/* empty (and the divider hidden) until Google sign-in is configured */}
            <div className="flex flex-col items-center gap-4 [&:not(:has(iframe,[role=button]))]:hidden">
                <p className="flex w-full items-center gap-4 text-sm text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">or</p>
                <GoogleLoginButton />
            </div>

            <p className="pt-2 text-center text-muted-foreground">
                Don&apos;t have an account?{' '}
                <Link href="/signup" className="font-bold text-primary-700 underline decoration-secondary-800 decoration-2 underline-offset-4">Sign Up</Link>
            </p>
        </form>
    )
}
