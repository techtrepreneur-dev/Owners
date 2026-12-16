import Image from "next/image";
import { Check } from "lucide-react";

import Logo from "@/components/Logo";
import { cn } from "@/lib/utils";

const points = ["Real photos and full prices", "Apply online and track every reply", "Deal with the owner or agent"];

type AuthShellProps = {
    title: string;
    subtitle?: React.ReactNode;
    /** wider column for long forms */
    wide?: boolean;
    children: React.ReactNode;
};

/** The frame of every signed-out page: photo panel on the left (desktop), form on the right. */
export default function AuthShell({ title, subtitle, wide, children }: AuthShellProps) {
    return (
        <div className="grid min-h-svh bg-white lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <aside className="hidden p-3 lg:block">
                <div className="sticky top-3 flex h-[calc(100svh-1.5rem)] flex-col justify-between overflow-hidden rounded-3xl p-10 text-white">
                    <Image src="/landing-splash.jpg" alt="" fill priority sizes="45vw" className="object-cover object-right" />
                    <div className="absolute inset-0 bg-linear-to-t from-primary-900/95 via-primary-900/45 to-primary-900/60" />
                    <Logo className="relative self-start" />
                    <div className="relative">
                        <p className="max-w-md text-4xl leading-tight font-bold tracking-tight text-balance xl:text-5xl">The keys are closer than you think.</p>
                        <ul className="mt-7 space-y-3 font-semibold text-primary-100">
                            {points.map((point) => (
                                <li key={point} className="flex items-center gap-3">
                                    <span className="flex size-5.5 items-center justify-center rounded-full bg-secondary-800 text-primary-800"><Check className="size-3.5" strokeWidth={3} /></span>
                                    {point}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </aside>

            <main className="flex flex-col px-5 py-7 sm:px-10">
                <Logo className="self-start lg:hidden" />
                <div className={cn("mx-auto my-auto w-full py-10", wide ? "max-w-2xl" : "max-w-md")}>
                    <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
                    {subtitle && <div className="mt-2.5 text-muted-foreground">{subtitle}</div>}
                    <div className="mt-8">{children}</div>
                </div>
            </main>
        </div>
    );
}
