import Header from "@/components/Header"
import { Input } from "@/components/ui/input"
import EditForm from "../_components/EditForm"
import { getApplication } from "@/lib/actions/application"

type Param = {
    params: Promise<{ id: string }>
}

export default async function page({ params }: Param) {
    const id = (await params).id
    const application = (await getApplication(id)).data;

    return (
        <div className="dashboard-container">
            <Header
                title="Edit Application"
                subtitle="Update application details"
            />
            <EditForm application={application} />
        </div>
    )
}
