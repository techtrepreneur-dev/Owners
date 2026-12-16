"use client";

import { NAVBAR_HEIGHT } from "@/lib/constants";
import { useSearchParams } from "next/navigation";
import React, { Suspense, useEffect } from "react";
import FiltersBar from "./_components/FiltersBar";
import FiltersFull from "./_components/FiltersFull";
import { cleanParams } from "@/lib/utils";
import { useSearchFiltersStore } from "@/store/search/useSearchFiltersStore";
import Listings from "./_components/Listings";

const SearchView = () => {
    const searchParams = useSearchParams();
    const setFilters = useSearchFiltersStore((s) => s.setFilters);
    const isFiltersFullOpen = useSearchFiltersStore((s) => s.isFiltersFullOpen);

    useEffect(() => {
        const initialFilters = Array.from(searchParams.entries()).reduce(
            (acc: Record<string, unknown>, [key, value]) => {
                if (key === "priceRange" || key === "squareFeet") {
                    acc[key] = value.split(",").map((v) => (v === "" ? null : Number(v)));
                } else if (key === "coordinates") {
                    acc[key] = value.split(",").map(Number);
                } else {
                    acc[key] = value === "any" ? null : value;
                }

                return acc;
            },
            {}
        );

        const cleanedFilters = cleanParams(initialFilters);
        setFilters(cleanedFilters);
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    return (
        <div
            className="mx-auto flex w-full flex-col px-3 sm:px-5"
            style={{
                height: `calc(100vh - ${NAVBAR_HEIGHT}px)`,
            }}
        >
            <FiltersBar />
            <div className="flex justify-between flex-1 overflow-hidden gap-3 mb-5">
                <div
                    className={`h-full overflow-auto transition-all duration-300 ease-in-out ${isFiltersFullOpen
                        ? "w-full shrink-0 opacity-100 visible md:w-72"
                        : "w-0 opacity-0 invisible"
                        }`}
                >
                    <FiltersFull />
                </div>
                {/* <Map /> */}
                <div className="min-w-0 flex-1 overflow-y-auto">
                    <Listings />
                </div>
            </div>
        </div>
    );
};

// useSearchParams needs a Suspense boundary
export default function SearchPage() {
    return (
        <Suspense>
            <SearchView />
        </Suspense>
    );
}