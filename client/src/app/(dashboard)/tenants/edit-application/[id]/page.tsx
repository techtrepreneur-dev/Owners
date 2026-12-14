"use client"

import { useParams } from "next/navigation"

import Header from "@/components/Header"
import Loading from "@/components/Loading"
import EditForm from "../_components/EditForm"
import useApplication from "@/hooks/applications/useApplication"

export default function Page() {
    const { id } = useParams<{ id: string }>()
    const { data, isPending } = useApplication(Number(id) || undefined)
    const application = data?.data

    return (
        <div className="dashboard-container">
            <Header
                title="Edit Application"
                subtitle="Update application details"
            />
            {isPending ? <Loading /> : application ? <EditForm application={application} /> : <p>Application not found</p>}
        </div>
    )
}
