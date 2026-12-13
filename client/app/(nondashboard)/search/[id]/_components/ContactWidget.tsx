<<<<<<< HEAD
"use client"
import { Button } from "@/components/ui/button";
import { Phone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAppSelector } from "@/state/store";
import ApplicationModal from "./ApplicationModal";
import { useState } from "react";

const ContactWidget = ({ propertyId }: { propertyId: number }) => {
    const router = useRouter();
    const authUser = useAppSelector((state) => state.global.authUser);

    const [modalOpen, setModalOpen] = useState(false)

    const handleButtonClick = () => {
        if (authUser) {
            setModalOpen(true)
        } else {
            router.push("/signin");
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
                <Button
                    className="w-full bg-primary-700 text-white hover:bg-primary-600"
                    onClick={handleButtonClick}
                >
                    {authUser ? "Submit Application" : "Sign In to Apply"}
                </Button>

                <hr className="my-4" />
                <div className="text-sm">
                    <div className="text-primary-600">
                        Note: An application fee of #50 is to be paid before application can be submitted.
                    </div>
                </div>
            </div>

            {authUser && (
                <ApplicationModal propertyId={propertyId} open={modalOpen} closeModal={setModalOpen} />
            )}
        </>
    );
};

=======
"use client"
import { Button } from "@/components/ui/button";
import { Phone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAppSelector } from "@/state/store";
import ApplicationModal from "./ApplicationModal";
import { useState } from "react";

const ContactWidget = ({ propertyId }: { propertyId: number }) => {
    const router = useRouter();
    const authUser = useAppSelector((state) => state.global.authUser);

    const [modalOpen, setModalOpen] = useState(false)

    const handleButtonClick = () => {
        if (authUser) {
            setModalOpen(true)
        } else {
            router.push("/signin");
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
                        <div className="text-lg font-bold text-primary-800">
                            (424) 340-5574
                        </div>
                    </div>
                </div>
                <Button
                    className="w-full bg-primary-700 text-white hover:bg-primary-600"
                    onClick={handleButtonClick}
                >
                    {authUser ? "Submit Application" : "Sign In to Apply"}
                </Button>

                <hr className="my-4" />
                <div className="text-sm">
                    <div className="text-primary-600 mb-1">Language: English, Bahasa.</div>
                    <div className="text-primary-600">
                        Open by appointment on Monday - Sunday
                    </div>
                </div>
            </div>

            {authUser && (
                <ApplicationModal propertyId={propertyId} open={modalOpen} closeModal={setModalOpen} />
            )}
        </>
    );
};

>>>>>>> dc674329f07e3ad51545dfaf9c7f724d1d01481a
export default ContactWidget;