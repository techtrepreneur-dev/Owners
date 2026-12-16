"use client"

import React from "react";
import { Loader2 } from "lucide-react";

import Card from "@/components/Card";
import CardCompact from "@/components/CardCompact";
import useMe from "@/hooks/auth/useMe";
import useProperties from "@/hooks/properties/useProperties";
import useTenant from "@/hooks/tenants/useTenant";
import useAddFavorite from "@/hooks/tenants/useAddFavorite";
import useRemoveFavorite from "@/hooks/tenants/useRemoveFavorite";
import { useSearchFiltersStore } from "@/store/search/useSearchFiltersStore";
import { filtersToSearchParams } from "@/utils/helpers/search-params";

const Listings = () => {

    const viewMode = useSearchFiltersStore((s) => s.viewMode);
    const filters = useSearchFiltersStore((s) => s.filters);

    const { data: me } = useMe();
    const authUser = me?.data;
    // favourites are a tenant thing
    const tenantId = authUser?.role === "tenant" ? authUser.id : undefined;
    const { data: tenantData } = useTenant(tenantId);
    const tenant = tenantData?.data;

    const { data, isPending: isLoading } = useProperties(filtersToSearchParams(filters));
    const properties = data?.data ?? [];

    const { mutate: addFavorite } = useAddFavorite();
    const { mutate: removeFavorite } = useRemoveFavorite();

    const isFavorite = (propertyId: number) =>
        tenant?.favorites?.some((fav) => fav.id === propertyId) || false;

    const handleFavoriteToggle = (propertyId: number) => {
        if (!tenantId) return;
        if (isFavorite(propertyId)) {
            removeFavorite({ id: tenantId, propertyId })
        } else {
            addFavorite({ id: tenantId, propertyId })
        }
    }

    if (properties.length === 0 && !isLoading) return <div className="rounded-2xl border border-dashed py-16 text-center text-muted-foreground">Sorry, no property matches your search</div>;

    return (
        <div className="w-full">
            <h3 className="text-sm px-4 font-bold flex gap-2 items-center">
                {isLoading ? <><Loader2 className="animate-spin" /></> : properties.length}
                <span className="text-gray-700 font-normal">
                    Places in {filters.location}
                </span>
            </h3>
            <div className="flex">
                <div className={`grid w-full gap-x-5 p-4 ${viewMode === "grid" ? "sm:grid-cols-2 lg:grid-cols-3" : "xl:grid-cols-2"}`}>
                    {properties.map((property) =>
                        viewMode === "grid" ? (
                            <Card
                                key={property.id}
                                property={property}
                                isFavorite={isFavorite(property.id)}
                                onFavoriteToggle={() => handleFavoriteToggle(property.id)}
                                showFavoriteButton={!!tenantId}
                                propertyLink={`/search/${property.id}`}
                            />
                        ) : (
                            <CardCompact
                                key={property.id}
                                property={property}
                                isFavorite={isFavorite(property.id)}
                                onFavoriteToggle={() => handleFavoriteToggle(property.id)}
                                showFavoriteButton={!!tenantId}
                                propertyLink={`/search/${property.id}`}
                            />
                        )
                    )}
                </div>
            </div>
        </div>
    );
};

export default Listings;
