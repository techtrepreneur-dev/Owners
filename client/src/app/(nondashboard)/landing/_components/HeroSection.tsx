import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown, Search } from "lucide-react";

// A plain GET form: /search already reads ?beds= and ?baths= from the URL.
const quickFilters = [
    { name: "beds", label: "Bedrooms", options: [["", "Any"], ["1", "1 or more"], ["2", "2 or more"], ["3", "3 or more"], ["4", "4 or more"]] },
    { name: "baths", label: "Bathrooms", options: [["", "Any"], ["1", "1 or more"], ["2", "2 or more"], ["3", "3 or more"]] },
];

const HeroSection = () => {
    return (
        <section className="bg-primary-800 px-2 pb-2 sm:px-3 sm:pb-3">
            <div className="relative flex min-h-[calc(100svh-5rem)] flex-col justify-end overflow-hidden rounded-3xl">
                <Image
                    src="/landing-splash.jpg"
                    alt="A modern home opening onto a garden and pool"
                    fill
                    sizes="100vw"
                    className="object-cover object-center"
                    priority
                />
                <div className="absolute inset-0 bg-linear-to-t from-primary-900/95 via-primary-900/55 to-primary-900/20" />

                <div className="relative mx-auto grid w-full max-w-7xl items-end gap-10 px-5 pt-28 pb-8 sm:px-8 sm:pb-12 lg:grid-cols-[1fr_24rem]">
                    <div className="text-white">
                        <h1 className="max-w-3xl text-5xl leading-[1.05] font-bold tracking-tight text-balance sm:text-6xl lg:text-7xl">
                            Find a home. Deal with its <span className="text-secondary-800">owner</span>.
                        </h1>
                        <p className="mt-5 max-w-xl text-lg text-primary-200">
                            Browse rentals with real photos and full prices, apply online, and get the owner or agent&apos;s contact as soon as they approve you.
                        </p>
                        <Link href="/signup" className="group mt-7 inline-flex items-center gap-2 font-bold underline decoration-secondary-800 decoration-2 underline-offset-8">
                            Have a place to rent out? List it
                            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                        </Link>
                    </div>

                    <form action="/search" method="get" className="rounded-3xl bg-white p-5 shadow-2xl">
                        <h2 className="text-lg font-bold">What do you need?</h2>
                        <div className="mt-4 grid grid-cols-2 gap-3">
                            {quickFilters.map((filter) => (
                                <label key={filter.name} className="block">
                                    <span className="text-xs font-semibold text-muted-foreground">{filter.label}</span>
                                    <span className="relative mt-1.5 block">
                                        <select name={filter.name} className="h-12 w-full appearance-none rounded-xl bg-primary-100 px-3.5 font-semibold outline-none focus-visible:ring-2 focus-visible:ring-secondary-800">
                                            {filter.options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                                        </select>
                                        <ChevronDown aria-hidden className="pointer-events-none absolute top-4 right-3 size-4" />
                                    </span>
                                </label>
                            ))}
                        </div>
                        <button type="submit" className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-secondary-800 font-bold text-primary-800 transition-colors hover:bg-secondary-600">
                            <Search className="size-4.5" /> Search homes
                        </button>
                    </form>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;
