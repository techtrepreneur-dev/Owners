"use client"

import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Building2, ChevronDown, KeyRound } from "lucide-react"

import { Field, inputClass, PasswordInput, SubmitButton } from "./fields"
import useSignUp from "@/hooks/auth/useSignUp"
import { stateData } from "@/lib/data"
import { signUpSchema, type SignUpFormValues } from "@/validations/auth-validation"

const roles = [
    { value: "tenant", icon: KeyRound, label: "Tenant", text: "I'm looking for a home" },
    { value: "manager", icon: Building2, label: "Agent/Owner", text: "I have a home to rent out" },
]

export function SignUpForm() {
    const { mutate: signUp, isPending: isLoading } = useSignUp()

    const { register, handleSubmit, formState: { errors } } = useForm<SignUpFormValues>({
        resolver: zodResolver(signUpSchema),
        defaultValues: {
            firstName: "", lastName: "", email: "", phone: "", state: "", city: "",
            password: "", confirmPassword: "", agreedToTerms: false,
        },
    })

    // confirmPassword and agreedToTerms are form-only
    const onSubmit = (values: SignUpFormValues) => {
        const { firstName, lastName, email, phone, state, city, role, password } = values
        signUp({ firstName, lastName, email, phone, state, city, role, password })
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Role */}
            <fieldset>
                <legend className="mb-1.5 text-sm font-bold">I am a</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                    {roles.map(({ value, icon: Icon, label, text }) => (
                        <label
                            key={value}
                            className="flex cursor-pointer items-center gap-3.5 rounded-xl border border-primary-300 p-4 transition has-checked:border-primary-700 has-checked:bg-secondary-800/15 has-focus-visible:ring-3 has-focus-visible:ring-secondary-800/40"
                        >
                            <input type="radio" value={value} {...register("role")} className="peer sr-only" required />
                            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-100 transition-colors peer-checked:bg-secondary-800"><Icon className="size-5" /></span>
                            <span>
                                <span className="block font-bold">{label}</span>
                                <span className="block text-sm text-muted-foreground">{text}</span>
                            </span>
                        </label>
                    ))}
                </div>
                {errors.role && <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600">{errors.role.message}</p>}
            </fieldset>

            <div className="grid gap-5 sm:grid-cols-2">
                <Field id="firstName" label="First name" error={errors.firstName?.message}>
                    <input id="firstName" type="text" autoComplete="given-name" {...register("firstName")} placeholder="Ada" className={inputClass} required />
                </Field>
                <Field id="lastName" label="Last name" error={errors.lastName?.message}>
                    <input id="lastName" type="text" autoComplete="family-name" {...register("lastName")} placeholder="Obi" className={inputClass} required />
                </Field>
                <Field id="email" label="Email" error={errors.email?.message}>
                    <input id="email" type="email" autoComplete="email" {...register("email")} placeholder="you@example.com" className={inputClass} required />
                </Field>
                <Field id="phone" label="Phone number" error={errors.phone?.message}>
                    <input id="phone" type="text" autoComplete="tel" {...register("phone")} placeholder="0908..." className={inputClass} required />
                </Field>
                <Field id="state" label="State of residence" error={errors.state?.message}>
                    <div className="relative">
                        <select id="state" {...register("state")} className={`${inputClass} appearance-none pr-11`} required>
                            <option value="">Choose a state</option>
                            {stateData.map((state) => (
                                <option key={state.id} value={state.name}>{state.name}</option>
                            ))}
                        </select>
                        <ChevronDown aria-hidden className="pointer-events-none absolute top-4 right-4 size-4" />
                    </div>
                </Field>
                <Field id="city" label="City" error={errors.city?.message}>
                    <input id="city" type="text" {...register("city")} placeholder="e.g. Ikeja" className={inputClass} required />
                </Field>
                <Field id="password" label="Password" error={errors.password?.message} hint="8 or more characters, with a capital letter and a number">
                    <PasswordInput id="password" autoComplete="new-password" {...register("password")} placeholder="Create a password" required />
                </Field>
                <Field id="confirmPassword" label="Confirm password" error={errors.confirmPassword?.message}>
                    <PasswordInput id="confirmPassword" autoComplete="new-password" {...register("confirmPassword")} placeholder="Type it again" required />
                </Field>
            </div>

            {/* Terms and Conditions */}
            <div>
                <div className="flex items-start gap-2.5 text-sm">
                    <input type="checkbox" id="agreedToTerms" {...register("agreedToTerms")} className="mt-0.5 size-4 shrink-0 accent-primary-700" required />
                    <label htmlFor="agreedToTerms" className="text-muted-foreground">
                        By creating an account, I agree to our{' '}
                        <Link href="/terms" className="font-bold text-primary-700 underline underline-offset-4">Terms of use</Link>{' '}
                        and{' '}
                        <Link href="/privacy" className="font-bold text-primary-700 underline underline-offset-4">Privacy Policy</Link>
                    </label>
                </div>
                {errors.agreedToTerms && <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600">{errors.agreedToTerms.message}</p>}
            </div>

            <SubmitButton isPending={isLoading}>Sign Up</SubmitButton>

            <p className="pt-2 text-center text-muted-foreground">
                Already have an account?{' '}
                <Link href="/signin" className="font-bold text-primary-700 underline decoration-secondary-800 decoration-2 underline-offset-4">Sign In</Link>
            </p>
        </form>
    )
}
