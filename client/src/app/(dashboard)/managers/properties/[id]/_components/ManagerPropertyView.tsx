"use client"

import { useParams } from "next/navigation";

import ImagePreviews from "./ImagePreview";
import PropertyOverview from "./PropertyOverview";
import PropertyDetails from "./PropertyDetails";
import PropertyLocation from "./PropertyLocation";
import ApplicationList from "./ApplicationList";
import Loading from "@/components/Loading";
import { PropertyNotFound } from "@/components/property-not-found";
import useProperty from "@/hooks/properties/useProperty";
import { parseMedia } from "@/utils/helpers/media";

export default function ManagerPropertyView() {
    const { id } = useParams<{ id: string }>();
    const { data, isPending } = useProperty(Number(id) || undefined);
    const property = data?.data;

    if (isPending) return <Loading />;
    if (!property) return <PropertyNotFound backTo="/managers/properties" />;

    const media = parseMedia(property.mediaUrls);

    return (
        <div>
            {media.length > 0 && <ImagePreviews medias={media} />}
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
