"use client";

import { useState } from "react";
import { FileText, Home, KeyRound, Megaphone, MessageCircle, Search, UserCheck, type LucideIcon } from "lucide-react";

import Reveal from "./Reveal";
import { cn } from "@/lib/utils";

type Step = { icon: LucideIcon; title: string; text: string };

const journeys: { label: string; steps: Step[] }[] = [
    {
        label: "I need a home",
        steps: [
            { icon: Search, title: "Search", text: "Filter homes by price, size and amenities, and save the ones you like." },
            { icon: FileText, title: "Apply", text: "Send your details and a message, and pay the application fee through Paystack." },
            { icon: MessageCircle, title: "Talk", text: "Once you're approved, the owner or agent's phone and email appear." },
            { icon: KeyRound, title: "Move in", text: "Agree the deal. The owner closes the application and the home is yours." },
        ],
    },
    {
        label: "I have one to rent out",
        steps: [
            { icon: Home, title: "Add it", text: "Upload photos and videos, set the rent and fees, and list the amenities." },
            { icon: Megaphone, title: "Publish", text: "Pay the listing fee through Paystack and your property shows up in search." },
            { icon: UserCheck, title: "Choose", text: "Read each application, then accept or decline it from your dashboard." },
            { icon: KeyRound, title: "Close", text: "Found your tenant? Closing takes the listing down and declines the rest." },
        ],
    },
];

const DiscoverSection = () => {
    const [active, setActive] = useState(0);

    return (
        <section id="how-it-works" className="scroll-mt-16 bg-primary-100 px-5 py-20 sm:px-8 lg:py-28">
            <div className="mx-auto max-w-7xl">
                <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-6">
                    <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">How it works</h2>
                    <div role="group" aria-label="Choose your side" className="flex rounded-full bg-white p-1.5">
                        {journeys.map((journey, index) => (
                            <button
                                key={journey.label}
                                type="button"
                                aria-pressed={index === active}
                                onClick={() => setActive(index)}
                                className={cn("rounded-full px-3.5 py-2.5 text-sm font-bold transition-colors sm:px-5", index === active ? "bg-primary-800 text-white" : "text-muted-foreground hover:text-primary-700")}
                            >
                                {journey.label}
                            </button>
                        ))}
                    </div>
                </Reveal>

                <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {journeys[active].steps.map((step, index) => (
                        <li key={step.title} className="rounded-3xl bg-white p-6">
                            <div className="flex items-center justify-between">
                                <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary-800 text-primary-800"><step.icon className="size-5.5" /></span>
                                <span aria-hidden className="text-4xl font-bold text-primary-300">{index + 1}</span>
                            </div>
                            <h3 className="mt-10 text-xl font-bold">{step.title}</h3>
                            <p className="mt-2 text-muted-foreground">{step.text}</p>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
};

export default DiscoverSection;
