import Image from "next/image";
import Link from "next/link";
import { Check, UserRound } from "lucide-react";

import Reveal from "./Reveal";
import { Button } from "@/components/ui/button";

const points = [
    "One dashboard for every property and application",
    "Accept or decline applicants in one click",
    "Approve someone and they get your contact to arrange a visit",
    "Edit or remove a listing whenever you want",
];

// illustration of the owner's application list, not real people
const applicants = [
    { name: "Applicant 1", status: "Approved" },
    { name: "Applicant 2", status: "Pending" },
    { name: "Applicant 3", status: "Pending" },
];

export default function OwnersSection() {
    return (
        <section id="for-owners" className="scroll-mt-16 bg-white px-5 py-20 sm:px-8 lg:py-28">
            <div className="mx-auto grid max-w-7xl overflow-hidden rounded-3xl bg-primary-800 text-white lg:grid-cols-2">
                <Reveal className="flex flex-col justify-center p-8 sm:p-12 lg:p-16">
                    <h2 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">Own it? Rent it out on your terms</h2>
                    <p className="mt-5 text-lg text-primary-300">For owners and agents who would rather choose a tenant than chase one.</p>
                    <ul className="mt-8 space-y-4">
                        {points.map((point) => (
                            <li key={point} className="flex items-start gap-3 font-semibold">
                                <span className="mt-0.5 flex size-5.5 shrink-0 items-center justify-center rounded-full bg-secondary-800 text-primary-800">
                                    <Check className="size-3.5" strokeWidth={3} />
                                </span>
                                {point}
                            </li>
                        ))}
                    </ul>
                    <Button asChild variant="secondary" className="mt-10 h-12 self-start rounded-full px-7 text-base font-bold hover:bg-secondary-600">
                        <Link href="/signup">List your property</Link>
                    </Button>
                </Reveal>
                <div aria-hidden className="relative flex min-h-110 items-center justify-center p-6 sm:p-10">
                    <Image src="/landing-discover-bg.jpg" alt="" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
                    <div className="relative w-full max-w-sm rounded-3xl bg-white p-6 text-primary-700 shadow-2xl">
                        <p className="text-lg font-bold">Applications</p>
                        <p className="text-sm text-muted-foreground">For your property</p>
                        <ul className="mt-5 divide-y">
                            {applicants.map(({ name, status }) => (
                                <li key={name} className="flex items-center gap-3 py-4">
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-100"><UserRound className="size-5" /></span>
                                    <span className="flex-1 font-bold">{name}</span>
                                    {status === "Approved" ? (
                                        <span className="rounded-full bg-green-100 px-3 py-1.5 text-xs font-bold text-green-800">Approved</span>
                                    ) : (
                                        <span className="rounded-full bg-secondary-800 px-3 py-1.5 text-xs font-bold text-primary-800">Accept</span>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </section>
    );
}
