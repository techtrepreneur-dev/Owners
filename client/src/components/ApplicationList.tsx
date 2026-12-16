"use client"
import ApplicationCard from "@/components/ApplicationCard";
import { CircleCheckBig, Clock, Grid, List, XCircle } from "lucide-react";
import React, { useEffect, useState } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuSeparator, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { FiSliders } from "react-icons/fi";
import { getDayCategory } from "@/lib/utils";
import ApplicationTable from "./ApplicationTable";
import type { applicationDetailResponseType, Role } from "@/utils/types";

export type ApplicationWithDay = applicationDetailResponseType & { day: ReturnType<typeof getDayCategory> };

type ApplicationListProps = { applications: applicationDetailResponseType[]; user: Role };

const ApplicationList = ({ applications: rawApplications, user }: ApplicationListProps) => {

    // "day" drives the Days filter
    const applications: ApplicationWithDay[] = React.useMemo(
        () => rawApplications.map((app) => ({ ...app, day: getDayCategory(app.applicationDate) })),
        [rawApplications]
    );

    const [applicationData, setApplicationData] = useState(applications);
    const [filterOptions, setFilterOptions] = useState<[string, string | number]>(['status', 'all']);

    // one entry per property, for the Property filter
    const properties = Array.from(
        new Map(applications.map(app => [app.property?.id, app])).values()
    );

    function handleFilter(type: string, value: string | number) {
        let result: ApplicationWithDay[] = applications
        if (type == "status") {
            result = value !== 'all' ? applications.filter((app) => app.status == value) : applications
            setFilterOptions([type, value])
        }
        if (type == "days") {
            result = value !== 'all' ? applications.filter((app) => app.day == value) : applications
            setFilterOptions([type, value])
        }
        if (type == "property") {
            result = value !== 'all' ? applications.filter((app) => app.property.id == value) : applications
            setFilterOptions([type, value])
        }
        setApplicationData(result)
    }
    useEffect(() => {
        setApplicationData(applications);
    }, [applications]);

    const userApplication = user === "manager" ? applicationData.filter((app) => app.status !== "Denied") : applicationData
    const [viewMode, setViewMode] = useState<string>("grid")
    return (
        <div className="w-full">
            {/* filters */}
            <div className="flex justify-between items-center mb-5">
                <div className="hidden flex-wrap gap-2 md:flex">
                    <button onClick={() => handleFilter("status", "all")} className={`border ${(filterOptions[1] === "all" && filterOptions[0] === "status") ? "border-primary-700 bg-primary-700 text-white" : "bg-white text-primary-600 hover:bg-primary-200"} rounded-full px-4 py-2 text-sm font-semibold transition-colors`}>All</button>
                    <button onClick={() => handleFilter("status", "Pending")} className={`border ${filterOptions[1] === "Pending" ? "border-primary-700 bg-primary-700 text-white" : "bg-white text-primary-600 hover:bg-primary-200"} rounded-full px-4 py-2 text-sm font-semibold transition-colors`}>Pending</button>
                    <button onClick={() => handleFilter("status", "Approved")} className={`border ${filterOptions[1] === "Approved" ? "border-primary-700 bg-primary-700 text-white" : "bg-white text-primary-600 hover:bg-primary-200"} rounded-full px-4 py-2 text-sm font-semibold transition-colors`}>Approved</button>
                    {user === 'tenant' && <button onClick={() => handleFilter("status", "Denied")} className={`border ${filterOptions[1] === "Denied" ? "border-primary-700 bg-primary-700 text-white" : "bg-white text-primary-600 hover:bg-primary-200"} rounded-full px-4 py-2 text-sm font-semibold transition-colors`}>Denied</button>}
                    <button onClick={() => handleFilter("status", "Closed")} className={`border ${filterOptions[1] === "Closed" ? "border-primary-700 bg-primary-700 text-white" : "bg-white text-primary-600 hover:bg-primary-200"} rounded-full px-4 py-2 text-sm font-semibold transition-colors`}>Closed</button>

                </div>
                <div className="flex w-full md:w-auto justify-between md:justify-start gap-5 items-center">
                    <DropdownMenu>
                        <DropdownMenuTrigger aria-label="Filter applications" className="rounded-full focus-visible:ring-3 focus-visible:ring-ring/50 flex items-center cursor-pointer gap-2 focus:outline-none">
                            <FiSliders className="size-10 rounded-full border bg-white p-3" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-80 max-w-[90vw] rounded-2xl border bg-white p-3 text-primary-700">
                            <div className="text-sm">Filter by:</div>
                            <div className='flex gap-3 my-1'>
                                <button
                                    onClick={() => handleFilter("status", "all")}
                                    className={`w-full text-left px-3 py-2 text-[12px] rounded-md transition-colors duration-150 flex items-center
                                                bg-primary-50 text-primary-600 border border-primary-200 border-l-3 ${filterOptions[0] === "status" ? "border-l-secondary-800" : "border-l-primary-600"}`}>
                                    <span>Status</span>
                                </button>
                                <button
                                    onClick={() => handleFilter("days", "all")}
                                    className={`w-full text-left px-3 py-2 text-[12px] rounded-md transition-colors duration-150 flex items-center
                                                bg-primary-50 text-primary-600 border border-primary-200 border-l-3 ${filterOptions[0] === "days" ? "border-l-secondary-800" : "border-l-primary-600"}`}>
                                    <span>Days</span>
                                </button>
                                {user === 'manager' &&
                                    <button
                                        onClick={() => handleFilter("property", "all")}
                                        className={`w-full text-left px-3 py-2 text-[12px] rounded-md transition-colors duration-150 flex items-center
                                                bg-primary-50 text-primary-600 border border-primary-200 border-l-3 ${filterOptions[0] === "property" ? "border-l-secondary-800" : "border-l-primary-600"}`}>
                                        <span>Property</span>
                                    </button>
                                }

                            </div>
                            <DropdownMenuSeparator className="bg-primary-200 mt-2" />
                            {filterOptions[0] === "status" &&
                                <div>
                                    <div
                                        className={`cursor-pointer px-2 py-1.5 rounded ${filterOptions[1] === 'all' ? 'bg-primary-100!' : ''} border-2 border-primary-200  mb-1 hover:bg-primary-600! hover:text-primary-100! text-xs!`}
                                        onClick={() => handleFilter("status", "all")}
                                    >
                                        All
                                    </div>
                                    <div
                                        className={`cursor-pointer px-2 py-1.5 rounded ${filterOptions[1] === 'Pending' ? 'bg-primary-100!' : ''} border-2 border-primary-200  mb-1 hover:bg-primary-600! hover:text-primary-100! text-xs!`}
                                        onClick={() => handleFilter("status", "Pending")}
                                    >
                                        Pending
                                    </div>
                                    <div
                                        className={`cursor-pointer px-2 py-1.5 rounded ${filterOptions[1] === 'Approved' ? 'bg-primary-100!' : ''} border-2 border-primary-200  mb-1 hover:bg-primary-600! hover:text-primary-100! text-xs!`}
                                        onClick={() => handleFilter("status", "Approved")}
                                    >
                                        Approved
                                    </div>

                                    <div
                                        className={`cursor-pointer px-2 py-1.5 rounded ${filterOptions[1] === 'Closed' ? 'bg-primary-100!' : ''} border-2 border-primary-200  mb-1 hover:bg-primary-600! hover:text-primary-100! text-xs!`}
                                        onClick={() => handleFilter("status", "Closed")}
                                    >
                                        Closed
                                    </div>

                                    {user === 'tenant' &&
                                        <div
                                            className={`cursor-pointer px-2 py-1.5 rounded ${filterOptions[1] === 'Denied' ? 'bg-primary-100!' : ''} border-2 border-primary-200  mb-1 hover:bg-primary-600! hover:text-primary-100! text-xs!`}
                                            onClick={() => handleFilter("status", "Denied")}
                                        >
                                            Denied
                                        </div>
                                    }
                                </div>
                            }
                            {filterOptions[0] === "days" &&
                                <div>
                                    <div
                                        className={`cursor-pointer px-2 py-1.5 rounded ${filterOptions[1] === 'all' ? 'bg-primary-100!' : ''} border-2 border-primary-200  mb-1 hover:bg-primary-600! hover:text-primary-100! text-xs!`}
                                        onClick={() => handleFilter("days", "all")}
                                    >
                                        All
                                    </div>
                                    <div
                                        className={`cursor-pointer px-2 py-1.5 rounded ${filterOptions[1] === 'today' ? 'bg-primary-100!' : ''} border-2 border-primary-200  mb-1 hover:bg-primary-600! hover:text-primary-100! text-xs!`}
                                        onClick={() => handleFilter("days", "today")}
                                    >
                                        Today
                                    </div>
                                    <div
                                        className={`cursor-pointer px-2 py-1.5 rounded ${filterOptions[1] === 'yesterday' ? 'bg-primary-100!' : ''} border-2 border-primary-200  mb-1 hover:bg-primary-600! hover:text-primary-100! text-xs!`}
                                        onClick={() => handleFilter("days", "yesterday")}
                                    >
                                        Yesterday
                                    </div>
                                    <div
                                        className={`cursor-pointer px-2 py-1.5 rounded ${filterOptions[1] === 'this_week' ? 'bg-primary-100!' : ''} border-2 border-primary-200  mb-1 hover:bg-primary-600! hover:text-primary-100! text-xs!`}
                                        onClick={() => handleFilter("days", "this_week")}
                                    >
                                        This week
                                    </div>
                                    <div
                                        className={`cursor-pointer px-2 py-1.5 rounded ${filterOptions[1] === 'older' ? 'bg-primary-100!' : ''} border-2 border-primary-200  mb-1 hover:bg-primary-600! hover:text-primary-100! text-xs!`}
                                        onClick={() => handleFilter("days", "older")}
                                    >
                                        Older
                                    </div>
                                </div>
                            }

                            {filterOptions[0] === "property" &&
                                <div>
                                    <div
                                        className={`cursor-pointer px-2 py-1.5 rounded ${filterOptions[1] === 'all' ? 'bg-primary-100!' : ''} border-2 border-primary-200  mb-1 hover:bg-primary-600! hover:text-primary-100! text-xs!`}
                                        onClick={() => handleFilter("property", "all")}
                                    >
                                        All
                                    </div>

                                    {properties.map((prop, index) => (
                                        <div
                                            key={index}
                                            className={`cursor-pointer px-2 py-1.5 rounded ${filterOptions[1] === prop.property.id ? 'bg-primary-100!' : ''} border-2 border-primary-200  mb-1 hover:bg-primary-600! hover:text-primary-100! text-xs!`}
                                            onClick={() => handleFilter("property", prop.property.id)}
                                        >
                                            {prop.property.name}
                                        </div>
                                    ))}
                                </div>
                            }
                        </DropdownMenuContent>
                    </DropdownMenu>


                    {/* View Mode */}
                    <div className="flex overflow-hidden rounded-full border bg-white">
                        <button
                            className={`
                                px-4 py-3 transition-colors hover:bg-primary-600 hover:text-primary-50
                               ${viewMode === "grid" ? "bg-primary-700 text-primary-50" : ""}
                            `}
                            aria-label="Card view"
                            onClick={() => setViewMode("grid")}
                        >
                            <List className="w-4 h-4" />
                        </button>
                        <button
                            className={`
                                px-4 py-3 transition-colors hover:bg-primary-600 hover:text-primary-50 
                                ${viewMode === "list" ? "bg-primary-700 text-primary-50" : ""}
                            `}
                            aria-label="Table view"
                            onClick={() => setViewMode("list")}
                        >
                            <Grid className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {viewMode === "grid" ? userApplication.map((application) => (
                <ApplicationCard
                    key={application.id}
                    application={application}
                    userType={user}
                >
                    {(user === "tenant" && application.status !== "Closed") &&
                        (
                            <div className="flex justify-between gap-5 w-full pb-4 px-4">
                                {application.status === "Approved" ? (
                                    <div className="grow rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-800 flex items-center">
                                        <CircleCheckBig className="w-5 h-5 mr-2" />
                                        Your application has been approved
                                    </div>
                                ) : application.status === "Pending" ? (
                                    <div className="grow rounded-xl bg-secondary-800/15 px-4 py-3 text-sm font-semibold text-primary-700 flex items-center">
                                        <Clock className="w-5 h-5 mr-2" />
                                        Your application is pending approval
                                    </div>
                                ) : (
                                    <div className="grow rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 flex items-center">
                                        <XCircle className="w-5 h-5 mr-2" />
                                        Your application has been denied
                                    </div>
                                )}
                            </div>)
                    }
                </ApplicationCard>
            )) : <ApplicationTable
                applications={userApplication}
                userType={user} />}
            {applicationData.length <= 0 && <div className="rounded-2xl border border-dashed bg-white py-16 text-center text-muted-foreground">No application available</div>}
        </div>
    );
};

export default ApplicationList;