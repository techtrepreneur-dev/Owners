"use client"
import { type FiltersState, useSearchFiltersStore } from "@/store/search/useSearchFiltersStore";
import { usePathname, useRouter } from "next/navigation";
import React from "react";
import { debounce } from "lodash";
import { cleanParams, cn, formatPriceValue } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Filter, Grid, List, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { PropertyTypeIcons } from "@/lib/constants";

const FiltersBar = () => {
    const router = useRouter();
    const pathname = usePathname();
    const filters = useSearchFiltersStore((s) => s.filters);
    const setFilters = useSearchFiltersStore((s) => s.setFilters);
    const isFiltersFullOpen = useSearchFiltersStore((s) => s.isFiltersFullOpen);
    const toggleFiltersFullOpen = useSearchFiltersStore((s) => s.toggleFiltersFullOpen);
    const viewMode = useSearchFiltersStore((s) => s.viewMode);
    const setViewMode = useSearchFiltersStore((s) => s.setViewMode);

    const updateURL = debounce((newFilters: FiltersState) => {
        const cleanFilters = cleanParams(newFilters);
        const updatedSearchParams = new URLSearchParams();

        Object.entries(cleanFilters).forEach(([key, value]) => {
            updatedSearchParams.set(
                key,
                Array.isArray(value) ? value.join(",") : value.toString()
            );
        });

        router.push(`${pathname}?${updatedSearchParams.toString()}`);
    });

    const handleFilterChange = (
        key: string,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        value: any,
        isMin: boolean | null
    ) => {
        let newValue = value;

        if (key === "priceRange" || key === "squareFeet") {
            const currentArrayRange: (number | null)[] = [...filters[key]];

            if (isMin !== null) {
                const index = isMin ? 0 : 1;
                currentArrayRange[index] = value === "any" ? null : Number(value);
            }
            newValue = currentArrayRange;
        } else if (key === "coordinates") {
            newValue = value === "any" ? [0, 0] : value.map(Number);
        } else {
            newValue = value === "any" ? "any" : value;
        }

        const newFilters = { ...filters, [key]: newValue } as FiltersState;
        setFilters(newFilters);
        updateURL(newFilters);
    };

    const handleLocationSearch = async () => {
        try {
            const response = await fetch(
                `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
                    filters.location
                )}.json?access_token=${process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN
                }&fuzzyMatch=true`
            );
            const data = await response.json();
            if (data.features && data.features.length > 0) {
                const [lng, lat] = data.features[0].center;

                setFilters({
                    location: filters.location,
                    coordinates: [lng, lat],
                });

                updateURL({ ...filters, location: filters.location, coordinates: [lng, lat] });
            }
        } catch (err) {
            console.error("Error search location:", err);
        }
    };

    return (
        <div className="flex w-full items-center justify-between py-3 md:py-5">
            {/* Filters */}
            <div className="flex min-w-0 items-center gap-3 overflow-x-auto p-2 *:shrink-0">
                {/* All Filters */}
                <Button
                    variant="outline"
                    className={cn(
                        "gap-2 rounded-full border-primary-300 hover:bg-primary-500 hover:text-primary-100",
                        isFiltersFullOpen && "bg-primary-700 text-primary-100"
                    )}
                    onClick={toggleFiltersFullOpen}
                >
                    <Filter className="w-4 h-4" />
                    <span>All Filters</span>
                </Button>

                {/* Search Location */}
                {!isFiltersFullOpen && (
                    <div className="flex items-center">
                        <Input
                            placeholder="Search location"
                            value={filters.location}
                            onChange={(e) => {
                                setFilters({ location: e.target.value });

                            }}
                            className="w-40 rounded-l-full rounded-r-none border-r-0 border-primary-300 pl-4"
                        />
                        <Button
                            onClick={handleLocationSearch}
                            className={`rounded-l-none rounded-r-full border-primary-300 shadow-none border hover:bg-primary-700 hover:text-primary-50`}
                        >
                            <Search className="w-4 h-4" />
                        </Button>
                    </div>
                )}


                {/* Price Range */}
                <div className="flex gap-1">
                    {/* Minimum Price Selector */}
                    <Select
                        value={filters.priceRange[0]?.toString() || "any"}
                        onValueChange={(value) =>
                            handleFilterChange("priceRange", value, true)
                        }
                    >
                        <SelectTrigger className="w-44 rounded-full border-primary-300">
                            <SelectValue>
                                {formatPriceValue(filters.priceRange[0], true)}
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                            <SelectItem value="any">Any Min Price</SelectItem>
                            {[50_000, 100_000, 200_000, 300_000, 500_000, 1_000_000, 2_000_000].map((price) => (
                                <SelectItem key={price} value={price.toString()}>
                                    {formatPriceValue(price, true)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {/* Maximum Price Selector */}
                    <Select
                        value={filters.priceRange[1]?.toString() || "any"}
                        onValueChange={(value) =>
                            handleFilterChange("priceRange", value, false)
                        }
                    >
                        <SelectTrigger className="w-44 rounded-full border-primary-300">
                            <SelectValue>
                                {formatPriceValue(filters.priceRange[1], false)}
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                            <SelectItem value="any">Any Max Price</SelectItem>
                            {[100_000, 200_000, 500_000, 1_000_000, 2_000_000, 5_000_000].map((price) => (
                                <SelectItem key={price} value={price.toString()}>
                                    {formatPriceValue(price, false)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Beds and Baths */}
                <div className="flex gap-1">
                    {/* Beds */}
                    <Select
                        value={filters.beds}
                        onValueChange={(value) => handleFilterChange("beds", value, null)}
                    >
                        <SelectTrigger className="w-30 rounded-full border-primary-300">
                            <SelectValue placeholder="Beds" />
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                            <SelectItem value="any">Any Beds</SelectItem>
                            <SelectItem value="1">1+ bed</SelectItem>
                            <SelectItem value="2">2+ beds</SelectItem>
                            <SelectItem value="3">3+ beds</SelectItem>
                            <SelectItem value="4">4+ beds</SelectItem>
                        </SelectContent>
                    </Select>

                    {/* Baths */}
                    <Select
                        value={filters.baths}
                        onValueChange={(value) => handleFilterChange("baths", value, null)}
                    >
                        <SelectTrigger className="w-30 rounded-full border-primary-300">
                            <SelectValue placeholder="Baths" />
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                            <SelectItem value="any">Any Baths</SelectItem>
                            <SelectItem value="1">1+ bath</SelectItem>
                            <SelectItem value="2">2+ baths</SelectItem>
                            <SelectItem value="3">3+ baths</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Property Type */}
                <Select
                    value={filters.propertyType || "any"}
                    onValueChange={(value) =>
                        handleFilterChange("propertyType", value, null)
                    }
                >
                    <SelectTrigger className="w-46 rounded-full border-primary-300">
                        <SelectValue placeholder="Home Type" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                        <SelectItem value="any">Any Property Type</SelectItem>
                        {Object.entries(PropertyTypeIcons).map(([type, Icon]) => (
                            <SelectItem key={type} value={type}>
                                <div className="flex items-center">
                                    <Icon className="w-4 h-4 mr-2" />
                                    <span>{type}</span>
                                </div>
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* View Mode */}
            <div className="hidden shrink-0 items-center p-2 sm:flex">
                <div className="flex overflow-hidden rounded-full border">
                    <Button
                        variant="ghost"
                        className={cn(
                            "px-3 py-1 rounded-none hover:bg-primary-600 hover:text-primary-50",
                            viewMode === "list" ? "bg-primary-700 text-primary-50" : ""
                        )}
                        onClick={() => setViewMode("list")}
                    >
                        <List className="w-5 h-5" />
                    </Button>
                    <Button
                        variant="ghost"
                        className={cn(
                            "px-3 py-1 rounded-none hover:bg-primary-600 hover:text-primary-50",
                            viewMode === "grid" ? "bg-primary-700 text-primary-50" : ""
                        )}
                        onClick={() => setViewMode("grid")}
                    >
                        <Grid className="w-5 h-5" />
                    </Button>
                </div>
            </div>
        </div>
    );

};

export default FiltersBar;