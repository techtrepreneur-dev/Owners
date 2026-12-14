import ApplicationList from "@/components/ApplicationList";
import Header from "@/components/Header";
import { listApplications } from "@/lib/actions/application";
import { getAuthUser } from "@/lib/actions/user";
import { getDayCategory } from "@/lib/utils";
import React from "react";

const Applications = async () => {

    const authUser = (await getAuthUser())?.data

    if (!authUser?.id) {
        return (
            <div className="dashboard-container">
                <Header title="Applications" subtitle="Please log in to view Applications" />
                <p>You must be logged in to view this page.</p>
            </div>
        );
    }
    const applications = await listApplications(authUser.id, "manager");



    return (
        <div className="dashboard-container">
            <Header
                title="Applications"
                subtitle="Track your property applications"
            />
            <div className="mt-10">
                <ApplicationList applications={applications?.data} user="manager" />
            </div>
        </div>
    );
};

export default Applications;