"use client"
import { Button } from "@/components/ui/button";
import { Phone } from "lucide-react";
import { useRouter } from "next/navigation";
import ApplicationModal from "./ApplicationModal";
import { useState } from "react";

import useMe from "@/hooks/auth/useMe";
import type { propertyDetailResponseType } from "@/utils/types";

const ContactWidget = ({ property }: { property: propertyDetailResponseType }) => {
    const router = useRouter();
    const { data: me } = useMe();
    const authUser = me?.data;

    const [modalOpen, setModalOpen] = useState(false)

    // the API sends a tenant only their own applications for this property
    const hasOpenApplication = property.applications.some(
        (application) => application.status === "Pending" || application.status === "Approved"
    );

    const handleButtonClick = () => {
        if (authUser) {
            setModalOpen(true)
        } else {
            router.push(`/signin?next=${encodeURIComponent(`/search/${property.id}`)}`);
        }
    };

    return (
        <>
            <div className="bg-white border border-primary-200 rounded-2xl p-7 h-fit min-w-[300px]">
                {/* Contact Property */}
                <div className="flex items-center gap-5 mb-4 border border-primary-200 p-4 rounded-xl">
                    <div className="flex items-center p-4 bg-primary-900 rounded-full">
                        <Phone className="text-primary-50" size={15} />
                    </div>
                    <div>
                        <p>Contact This Property</p>

                    </div>
                </div>
                {authUser?.role === "manager" ? (
                    <div className="text-sm text-primary-600">Only tenants can apply for a property.</div>
                ) : hasOpenApplication ? (
                    <div className="text-sm text-primary-600">You have already applied for this property.</div>
                ) : (
                    <Button
                        className="w-full bg-primary-700 text-white hover:bg-primary-600"
                        onClick={handleButtonClick}
                    >
                        {authUser ? "Submit Application" : "Sign In to Apply"}
                    </Button>
                )}

                <hr className="my-4" />
                <div className="text-sm">
                    <div className="text-primary-600">
                        Note: An application fee of #50 is to be paid before application can be submitted.
                    </div>
                </div>
            </div>

            {authUser?.role === "tenant" && (
                <ApplicationModal propertyId={property.id} open={modalOpen} closeModal={setModalOpen} />
            )}
        </>
    );
};

export default ContactWidget;
