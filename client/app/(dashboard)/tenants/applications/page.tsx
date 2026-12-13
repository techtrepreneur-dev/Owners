<<<<<<< HEAD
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
  const applications = await listApplications(authUser.id, "tenant");


  return (
    <div className="dashboard-container">
      <Header
        title="Applications"
        subtitle="Track your property applications"
      />
      <div className="mt-10">
        <ApplicationList applications={applications?.data} user="tenant" />
      </div>
    </div>
  );
};

=======
import ApplicationCard from "@/components/ApplicationCard";
import ApplicationList from "@/components/ApplicationList";
import Header from "@/components/Header";
import { listApplications } from "@/lib/actions/application";
import { getAuthUser } from "@/lib/actions/user";
import { CircleCheckBig, Clock, Download, XCircle } from "lucide-react";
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
    const applications = await listApplications(authUser.id, "tenant");

    return (
        <div className="dashboard-container">
            <Header
                title="Applications"
                subtitle="Track your property applications"
            />
            <ApplicationList applications={applications?.data} user="tenant" />
        </div>
    );
};

>>>>>>> dc674329f07e3ad51545dfaf9c7f724d1d01481a
export default Applications;