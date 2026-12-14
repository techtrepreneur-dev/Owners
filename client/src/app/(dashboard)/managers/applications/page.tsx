"use client"

import ApplicationList from "@/components/ApplicationList";
import Header from "@/components/Header";
import Loading from "@/components/Loading";
import useMe from "@/hooks/auth/useMe";
import useApplications from "@/hooks/applications/useApplications";

export default function Applications() {
    const { data: me } = useMe()
    const { data, isPending } = useApplications(me?.data?.id, "manager")

    return (
        <div className="dashboard-container">
            <Header
                title="Applications"
                subtitle="Track your property applications"
            />
            <div className="mt-10">
                {isPending ? <Loading /> : <ApplicationList applications={data?.data ?? []} user="manager" />}
            </div>
        </div>
    );
};
