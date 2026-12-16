"use client";

import { useState } from "react";
import { EyeClosedIcon, EyeIcon, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

// Looks only: the forms keep their own react-hook-form setup and spread register() into these.

export const inputClass =
    "h-12 w-full rounded-xl border border-primary-300 bg-white px-4 font-medium outline-none transition placeholder:text-primary-500 focus:border-primary-700 focus:ring-3 focus:ring-secondary-800/40";

type FieldProps = { id: string; label: string; error?: string; hint?: string; className?: string; children: React.ReactNode };

export function Field({ id, label, error, hint, className, children }: FieldProps) {
    return (
        <div className={className}>
            <label htmlFor={id} className="mb-1.5 block text-sm font-bold">{label}</label>
            {children}
            {hint && !error && <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
            {error && <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600">{error}</p>}
        </div>
    );
}

export function PasswordInput({ className, ...props }: Omit<React.ComponentProps<"input">, "type">) {
    const [visible, setVisible] = useState(false);

    return (
        <div className="relative">
            <input {...props} type={visible ? "text" : "password"} className={cn(inputClass, "pr-12", className)} />
            <button
                type="button"
                aria-label={visible ? "Hide password" : "Show password"}
                onClick={() => setVisible(!visible)}
                className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-primary-500 hover:text-primary-700"
            >
                {visible ? <EyeClosedIcon className="size-5" /> : <EyeIcon className="size-5" />}
            </button>
        </div>
    );
}

export function SubmitButton({ isPending, className, children }: { isPending: boolean; className?: string; children: React.ReactNode }) {
    return (
        <button
            type="submit"
            disabled={isPending}
            className={cn("flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-secondary-800 font-bold text-primary-800 outline-none transition-colors hover:bg-secondary-600 focus-visible:ring-3 focus-visible:ring-primary-700 disabled:opacity-60", className)}
        >
            {isPending ? <Loader2 className="animate-spin" /> : children}
        </button>
    );
}
