"use client"

import Header from "@/components/Header";
import Loading from "@/components/Loading";
import PropertyList from "./_components/PropertyList";
import useMe from "@/hooks/auth/useMe";
import useManagerProperties from "@/hooks/managers/useManagerProperties";

export default function Page() {
    const { data: me } = useMe()
    const { data, isPending } = useManagerProperties(me?.data?.id)

    return (
        <div>
            <Header
                title="Properties"
                subtitle="Browse and manage your property listings"
            />
            {isPending ? <Loading /> : <PropertyList properties={data?.data ?? []} />}
        </div>
    );
};
