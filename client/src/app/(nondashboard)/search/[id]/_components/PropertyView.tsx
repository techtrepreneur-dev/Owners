"use client"

import { useParams } from "next/navigation";

import ImagePreviews from "./ImagePreview";
import PropertyOverview from "./PropertyOverview";
import PropertyDetails from "./PropertyDetails";
import PropertyLocation from "./PropertyLocation";
import ContactWidget from "./ContactWidget";
import Loading from "@/components/Loading";
import { PropertyNotFound } from "@/components/property-not-found";
import useProperty from "@/hooks/properties/useProperty";
import { parseMedia } from "@/utils/helpers/media";

export default function PropertyView() {
    const { id } = useParams<{ id: string }>();
    const { data, isPending } = useProperty(Number(id) || undefined);
    const property = data?.data;

    if (isPending) return <Loading />;
    if (!property) return <PropertyNotFound backTo="/search" />;

    const media = parseMedia(property.mediaUrls);

    return (
        <div>
            {media.length > 0 && <ImagePreviews medias={media} />}
            <div className="flex flex-col md:flex-row justify-center gap-10 mx-10 md:w-2/3 md:mx-auto mt-16 mb-8">
                <div className="order-2 md:order-1">
                    <PropertyOverview property={property} />
                    <PropertyDetails property={property} />
                    <PropertyLocation property={property} />
                </div>

                <div className="order-1 md:order-2">
                    <ContactWidget property={property} />
                </div>
            </div>
        </div>
    );
};
