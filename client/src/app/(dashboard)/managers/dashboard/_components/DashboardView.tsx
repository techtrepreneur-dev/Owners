"use client"

import { Coins, HomeIcon, Paperclip, TrophyIcon } from 'lucide-react'

import Card from "@/components/Card";
import Header from "@/components/Header";
import PendingApplications from "./PendingApplications";
import useMe from "@/hooks/auth/useMe";
import useApplications from "@/hooks/applications/useApplications";
import useManager from "@/hooks/managers/useManager";
import useManagerProperties from "@/hooks/managers/useManagerProperties";
import { getDayCategory } from "@/lib/utils";

export default function DashboardView() {
    const { data: me } = useMe()
    const managerId = me?.data?.id

    const { data: managerData } = useManager(managerId)
    const { data: propertiesData } = useManagerProperties(managerId)
    const { data: applicationsData } = useApplications(managerId, "manager")

    const properties = propertiesData?.data ?? []
    // live = paid for, shown in search
    const activeProperties = properties.filter((property) => !property.pendingStatus && property.activeStatus)

    const pendingApplications = (applicationsData?.data ?? [])
        .filter((app) => app.status === "Pending")
        .map((app) => ({ ...app, day: getDayCategory(app.applicationDate) }))

    return (
        <div className="dashboard-container">
            <Header
                title="Overview"
                subtitle=""
            />

            {/* overview */}
            <section className='grid grid-cols-1 grid-flow-row sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-[32px] md:gap-x-[30px] max-w-full'>
                <div className="w-full md:basis-[20%] border-t-4 border-t-secondary-800 bg-white rounded-[10px] px-[22px] py-[18px]  shadow">
                    <div className="flex justify-between items-center">
                        <p className='text-xs text-primary-600 tracking-[1.5px]'>Active Earnings</p> <span><Coins className="text-secondary-800" /></span>
                    </div>
                    {/* TODO: the API has no earnings endpoint yet */}
                    <div className='text-2xl sand-600 mt-2'>—</div>
                </div>

                <div className="w-full md:basis-[20%] border-t-4 border-t-blue-500 bg-white rounded-[10px] px-[22px] py-[18px]  shadow">
                    <div className="flex justify-between items-center">
                        <p className='text-xs text-primary-600 tracking-[1.5px]'>Active Properties</p> <span><HomeIcon className="text-blue-500" /></span>
                    </div>
                    <div className='text-2xl sand-600 mt-2'>{propertiesData ? activeProperties.length : "—"}</div>
                </div>

                <div className="w-full md:basis-[20%] border-t-4 border-t-secondary-800 bg-white rounded-[10px] px-[22px] py-[18px]  shadow">
                    <div className="flex justify-between items-center">
                        <p className='text-xs text-primary-600 tracking-[1.5px]'>Pending Applications</p> <span><Paperclip className="text-secondary-800" /></span>
                    </div>
                    <div className='text-2xl sand-600 mt-2'>{applicationsData ? pendingApplications.length : "—"}</div>
                </div>

                <div className="w-full md:basis-[20%] border-t-4 border-t-blue-500 bg-white rounded-[10px] px-[22px] py-[18px]  shadow">
                    <div className="flex justify-between items-center">
                        <p className='text-xs text-primary-600 tracking-[1.5px]'>Tier</p> <span><TrophyIcon className="text-blue-500" /></span>
                    </div>
                    <div className='text-2xl sand-600 mt-2'>{managerData?.data?.tire ?? "—"}</div>
                </div>
            </section>

            <div className="h-full bg-primary-100 rounded-4xl shadow-sm border border-gray-100 mt-10 -m-5 p-5">
                <div className="flex flex-wrap md:flex-nowrap justify-between gap-8">
                    {/* active properties */}
                    <div className="w-full md:w-8/12">
                        <Header
                            title="Active Properties"
                            subtitle="Browse and manage your property listings"
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2  gap-6">
                            {activeProperties.map((property) => (
                                <Card
                                    key={property.id}
                                    property={property}
                                    isFavorite={true}
                                    showFavoriteButton={false}
                                    propertyLink={`/managers/properties/${property.id}`}
                                />
                            ))}
                        </div>
                        {propertiesData && activeProperties.length === 0 && (
                            <p>You don&lsquo;t have any active properties yet</p>
                        )}
                    </div>

                    {/* pending applications */}
                    <div className="w-full md:w-4/12 rounded-2xl">
                        <PendingApplications applications={pendingApplications} />
                    </div>
                </div>

            </div>

        </div>
    );
};
