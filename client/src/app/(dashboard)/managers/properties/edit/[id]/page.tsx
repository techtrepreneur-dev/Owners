"use client"

import { useParams } from "next/navigation";

import EditPropertyForm from "../_components/EditPropertyForm";
import Header from "@/components/Header";
import Loading from "@/components/Loading";
import useProperty from "@/hooks/properties/useProperty";

export default function EditPropertyPage() {
    const { id } = useParams<{ id: string }>();
    const { data, isPending } = useProperty(Number(id) || undefined);
    const property = data?.data;

    if (isPending) return <Loading />;

    if (!property) {
        return (
            <div className="dashboard-container">
                <Header title="Edit Property" subtitle="Property not found" />
                <div className="bg-white rounded-xl py-6 px-3 md:px-6 text-center py-20">
                    <h2 className="text-lg font-semibold text-red-500">Property not found</h2>
                    <p className="text-gray-500 mt-2">
                        The property you are trying to edit does not exist.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-container">
            <Header
                title="Edit Property"
                subtitle="Update your property listing details"
            />
            <div className="bg-white rounded-xl py-6 px-3 md:px-6">
                <EditPropertyForm property={property} />
            </div>
        </div>
    );
}
