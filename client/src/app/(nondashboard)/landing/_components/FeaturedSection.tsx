import Image from "next/image";
import { BedDouble, Check, Heart, MapPin, SlidersHorizontal } from "lucide-react";

import Reveal from "./Reveal";
import StatusBadge from "@/components/StatusBadge";

const filters = ["Price", "Bedrooms", "Bathrooms", "Home type", "Size", "Parking", "Pool", "Wi-Fi", "Pets allowed", "Air conditioning"];

const FeaturesSection = () => {
    return (
        <section className="bg-white px-5 py-20 sm:px-8 lg:py-28">
            <div className="mx-auto max-w-7xl">
                <Reveal className="mb-12 max-w-2xl">
                    <h2 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">Know the place before you visit</h2>
                    <p className="mt-4 text-lg text-muted-foreground">The things that usually take five phone calls are already on the listing.</p>
                </Reveal>

                <div className="grid gap-4 lg:grid-cols-3">
                    {/* photos */}
                    <Reveal className="relative flex min-h-96 items-end overflow-hidden rounded-3xl lg:col-span-2">
                        <Image src="/landing-call-to-action.jpg" alt="A bright living room with a sofa and tall windows" fill sizes="(max-width: 1024px) 100vw, 66vw" className="object-cover" />
                        <div className="absolute inset-0 bg-linear-to-t from-primary-900/90 via-primary-900/30 to-transparent" />
                        <div className="relative p-7 text-white">
                            <h3 className="text-2xl font-bold">See every room first</h3>
                            <p className="mt-2 max-w-md text-primary-200">Listings can carry up to ten photos and two videos, so you only travel for places you already like.</p>
                        </div>
                    </Reveal>

                    {/* costs */}
                    <Reveal delay={0.1} className="flex flex-col justify-between gap-10 rounded-3xl bg-secondary-800 p-7 text-primary-800">
                        <ul className="space-y-3 font-semibold">
                            {["Monthly rent", "Other fees", "Total to pay"].map((item) => (
                                <li key={item} className="flex items-center justify-between rounded-xl bg-white/45 px-4 py-3">
                                    {item} <Check className="size-5" />
                                </li>
                            ))}
                        </ul>
                        <div>
                            <h3 className="text-2xl font-bold">The full cost, up front</h3>
                            <p className="mt-2">Rent, extra fees and the total are shown before you apply.</p>
                        </div>
                    </Reveal>

                    {/* filters */}
                    <Reveal className="flex flex-col justify-between gap-10 rounded-3xl bg-primary-100 p-7">
                        <div className="flex flex-wrap gap-2">
                            {filters.map((filter) => (
                                <span key={filter} className="rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold">{filter}</span>
                            ))}
                        </div>
                        <div>
                            <h3 className="flex items-center gap-2.5 text-2xl font-bold"><SlidersHorizontal aria-hidden className="size-5.5" /> Filter by what matters</h3>
                            <p className="mt-2 text-muted-foreground">Narrow the list down to homes that fit how you live.</p>
                        </div>
                    </Reveal>

                    {/* favourites */}
                    <Reveal delay={0.1} className="flex flex-col justify-between gap-10 rounded-3xl bg-primary-100 p-7">
                        <div aria-hidden className="flex items-center gap-4 rounded-2xl bg-white p-3">
                            <Image src="/landing-i1.png" alt="" width={160} height={160} className="size-20 rounded-xl object-cover" />
                            <div className="min-w-0 flex-1 space-y-1.5 text-sm text-muted-foreground">
                                <p className="flex items-center gap-1.5"><BedDouble className="size-4" /> Bedrooms</p>
                                <p className="flex items-center gap-1.5"><MapPin className="size-4" /> Location</p>
                            </div>
                            <Heart className="mr-2 size-6 fill-red-500 text-red-500" />
                        </div>
                        <div>
                            <h3 className="text-2xl font-bold">Keep a shortlist</h3>
                            <p className="mt-2 text-muted-foreground">Save homes to your favorites and come back when you&apos;re ready.</p>
                        </div>
                    </Reveal>

                    {/* tracking */}
                    <Reveal delay={0.2} className="flex flex-col justify-between gap-10 rounded-3xl bg-primary-800 p-7 text-white">
                        <ul aria-label="Application statuses" className="space-y-3">
                            {[["Pending", "Waiting for a reply"], ["Approved", "Contact unlocked"], ["Closed", "The home is yours"]].map(([status, meaning]) => (
                                <li key={status} className="flex items-center justify-between rounded-xl bg-white/8 px-4 py-3 text-sm font-semibold">
                                    {meaning} <StatusBadge status={status} className="bg-white text-primary-700" />
                                </li>
                            ))}
                        </ul>
                        <div>
                            <h3 className="text-2xl font-bold">Always know where you stand</h3>
                            <p className="mt-2 text-primary-300">Every application shows its status, so you&apos;re never left guessing.</p>
                        </div>
                    </Reveal>
                </div>
            </div>
        </section>
    );
};

export default FeaturesSection;
