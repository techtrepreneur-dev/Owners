import { getProperty } from "@/lib/actions/property";
import EditPropertyForm from "../_components/EditPropertyForm";
import Header from "@/components/Header";

type Param = {
    params: Promise<{ id: string }>;
};

export default async function EditPropertyPage({ params }: Param) {
    const id = (await params).id;
    const propertyId = parseInt(id);

    // fetch the current property from the server backend
    const result = await getProperty(propertyId);
    const property = result?.data;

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
