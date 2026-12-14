"use client"

import Header from "@/components/Header";
import Loading from "@/components/Loading";
import FavoriteListing from "./_components/FavoriteListing";
import useMe from "@/hooks/auth/useMe";
import useTenant from "@/hooks/tenants/useTenant";

export default function Favorites() {
    const { data: me } = useMe()
    const { data, isPending } = useTenant(me?.data?.id)
    const tenant = data?.data
    const favoriteProperties = tenant?.favorites ?? []

    return (
        <div className="dashboard-container">
            <Header
                title="Favorited Properties"
                subtitle="Browse and manage your saved property listings"
            />
            {isPending ? <Loading /> : tenant && <FavoriteListing properties={favoriteProperties} tenant={tenant} />}
            {!isPending && favoriteProperties.length === 0 && (
                <p>You don&lsquo;t have any favorited properties</p>
            )}
        </div>
    );
};
