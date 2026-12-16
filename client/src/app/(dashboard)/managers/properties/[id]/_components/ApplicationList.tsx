"use client"

import { useState } from "react"
import Application from "./Application"
import type { propertyDetailResponseType } from "@/utils/types"

export default function ApplicationList({ property }: { property: propertyDetailResponseType }) {
    const applications = property.applications
    const [slice, setSlice] = useState(3)
    const userApplication = applications.filter((app) => app.status !== "Denied")

    const userAppArray = userApplication.slice(0, slice)

    return (
        <div>{
            userApplication.length <= 0 ? <div className="text-xs text-primary-500 mt-2">!No applications for this property yet</div> :
                <div>
                    <div className="text-xs text-primary-500 mt-1 mb-3">Take quick action, accept or decline applications</div>
                    {userAppArray.map((item) => (
                        <Application key={item.id} application={item} />
                    ))}
                </div>
        }
            {(userApplication.length > 3 && userAppArray.length <= 3) && <div
                onClick={() => setSlice(userApplication.length + 1)}
                className="mx-auto inline-block text-xs font-semibold text-primary-600 border border-primary-500 px-2 py-1 rounded cursor-pointer mt-2 sand-500">View all</div>}
            {userAppArray.length > 3 && <div
                onClick={() => setSlice(3)}
                className="mx-auto inline-block text-xs font-semibold text-primary-600 border border-primary-500 px-2 py-1 rounded cursor-pointer mt-2 sand-500">Show less</div>}
        </div>
    )
}
