
// import { useParams } from "next/navigation";
// import React, { useEffect, useState } from "react";
import ImagePreviews from "./_components/ImagePreview";
import PropertyOverview from "./_components/PropertyOverview";
import PropertyDetails from "./_components/PropertyDetails";
import PropertyLocation from "./_components/PropertyLocation";
import { getProperty } from "@/lib/actions/property";
import ApplicationList from "./_components/ApplicationList";

type Param = {
    params: Promise<{ id: string }>
}

export default async function page({ params }: Param) {

    const id = (await params).id

    // fetch property from backend
    const property = (await getProperty(parseInt(id)))?.data
    const media = JSON.parse(property.mediaUrls)

    return (
        <div>
            <ImagePreviews
                medias={media}
            />
            <div className="flex flex-col md:flex-row items-start justify-center gap-15 px-2 md:px-0 w-full md:w-[95%] md:mx-auto mt-16 mb-8">
                <div className="order-2 md:order-1 w-full md:w-8/12">
                    <PropertyOverview property={property} />
                    <PropertyDetails property={property} />
                    <PropertyLocation property={property} />
                </div>

                <div className="order-1 md:order-2 w-full md:w-4/12 p-4 rounded-lg border border-primary-200 shadow-md">
                    <div className="text-xl font-semibold text-primary-600">
                        Recent Applications
                    </div>
                    <ApplicationList property={property} />
                </div>
            </div>
        </div>
    );
};
