"use client"

import { Clock3, FileText, HomeIcon, TrophyIcon } from 'lucide-react'

import Header from "@/components/Header";
import { Skeleton } from "@/components/ui/skeleton";
import ApplicationsChart, { countByDay } from "./ApplicationsChart";
import PendingApplications from "./PendingApplications";
import PropertiesTable from "./PropertiesTable";
import RecentApplications from "./RecentApplications";
import StatCard from "./StatCard";
import useMe from "@/hooks/auth/useMe";
import useApplications from "@/hooks/applications/useApplications";
import useManager from "@/hooks/managers/useManager";
import useManagerProperties from "@/hooks/managers/useManagerProperties";
import { getDayCategory } from "@/lib/utils";

export default function DashboardView() {
    const { data: me } = useMe()
    const managerId = me?.data?.id

    const { data: managerData } = useManager(managerId)
    const { data: propertiesData, isPending: isPropertiesPending } = useManagerProperties(managerId)
    const { data: applicationsData, isPending: isApplicationsPending } = useApplications(managerId, "manager")

    const properties = propertiesData?.data ?? []
    // live = paid for, shown in search
    const activeProperties = properties.filter((property) => !property.pendingStatus && property.activeStatus)

    const applications = applicationsData?.data ?? []
    const pendingApplications = applications
        .filter((app) => app.status === "Pending")
        .map((app) => ({ ...app, day: getDayCategory(app.applicationDate) }))

    const lastWeek = countByDay(applications, 7).map((point) => point.count)
    const lastWeekTotal = lastWeek.reduce((sum, count) => sum + count, 0)
    const newToday = pendingApplications.filter((app) => app.day === "today").length

    return (
        <div className="dashboard-container">
            <Header
                title="Overview"
                subtitle="How your properties and applications are doing"
            />

            {/* overview */}
            <section aria-label="Summary" className='grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4'>
                <StatCard
                    featured
                    icon={HomeIcon}
                    label="Active properties"
                    value={propertiesData ? activeProperties.length : "—"}
                    note={propertiesData ? `of ${properties.length} in total` : undefined}
                    share={properties.length ? activeProperties.length / properties.length : 0}
                    href="/managers/properties"
                />
                <StatCard
                    icon={Clock3}
                    label="Pending applications"
                    value={applicationsData ? pendingApplications.length : "—"}
                    note={applicationsData ? `${newToday} new today` : undefined}
                    href="/managers/applications"
                />
                <StatCard
                    icon={FileText}
                    label="All applications"
                    value={applicationsData ? applications.length : "—"}
                    note={applicationsData ? `${lastWeekTotal} in the last 7 days` : undefined}
                    bars={lastWeek}
                    href="/managers/applications"
                />
                <StatCard
                    icon={TrophyIcon}
                    label="Tier"
                    value={managerData?.data?.tire ?? "—"}
                    note="Your account level"
                    href="/managers/settings"
                />
            </section>

            <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
                <div className="min-w-0 xl:col-span-2">
                    {isApplicationsPending ? <Skeleton className="h-85 rounded-2xl bg-white" /> : <ApplicationsChart applications={applications} />}
                </div>
                <PendingApplications applications={pendingApplications} />
            </div>

            <div className="mt-4 grid grid-cols-1 items-start gap-4 xl:grid-cols-3">
                <div className="min-w-0 xl:col-span-2">
                    {isPropertiesPending ? <Skeleton className="h-85 rounded-2xl bg-white" /> : <PropertiesTable properties={properties} />}
                </div>
                <RecentApplications applications={applications} />
            </div>
        </div>
    );
};
