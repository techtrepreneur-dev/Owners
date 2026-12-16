"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import Card from "@/components/Card";
import useProperties from "@/hooks/properties/useProperties";

/** The first three published properties. Hidden while there are none to show. */
export default function ListingsSection() {
    const { data } = useProperties({});
    const properties = (data?.data ?? []).slice(0, 3);

    if (properties.length === 0) return null;

    return (
        <section className="bg-primary-100 px-5 py-20 sm:px-8 lg:py-28">
            <div className="mx-auto max-w-7xl">
                <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                    <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">Available now</h2>
                    <Link href="/search" className="group inline-flex items-center gap-2 font-bold">
                        See every home <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                </div>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {properties.map((property) => (
                        <Card key={property.id} property={property} showFavoriteButton={false} propertyLink={`/search/${property.id}`} />
                    ))}
                </div>
            </div>
        </section>
    );
}
