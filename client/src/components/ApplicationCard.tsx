"use client";
import { Check, CheckCheck, Clock, Loader2, Mail, MapPin, PhoneCall, StarIcon, UserCircle, XCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import { ConfirmActionDialog } from "./ConfirmActionDialog";
import InfoBox from "./InfoBox";
import useApproveApplication from "@/hooks/applications/useApproveApplication";
import useCancelApplication from "@/hooks/applications/useCancelApplication";
import useCloseApplication from "@/hooks/applications/useCloseApplication";
import { dateFormater, resolveMediaUrl } from "@/lib/utils";
import { useInfoGuideStore } from "@/store/ui/useInfoGuideStore";
import { parseMedia } from "@/utils/helpers/media";
import type { applicationDetailResponseType, Role } from "@/utils/types";

type ApplicationCardProps = {
    application: applicationDetailResponseType;
    userType: Role;
    children?: React.ReactNode;
};

const ApplicationCard = ({
    application,
    userType,
    children,
}: ApplicationCardProps) => {

    const { mutate: approveApplication, isPending } = useApproveApplication();
    // tenant: deletes the application; manager: declines it
    const { mutate: cancelApplication, isPending: isCanclePending } = useCancelApplication();
    const { mutate: closeApplication, isPending: isClosePending } = useCloseApplication();
    const [dialogOpen, setDialogOpen] = useState({ open: false, type: "" });

    const isToggleInfo = useInfoGuideStore((s) => s.isInfoOn);

    const cover = parseMedia(application.property.mediaUrls).find((item) => item.mediaType === "image");
    const [imgSrc, setImgSrc] = useState(resolveMediaUrl(cover?.url) || "/placeholder.jpg");

    const contactPerson =
        userType === "manager" ? application.tenant : application.property.manager;

    const dateTime = dateFormater(application.createdAt);

    const acceptApplication = (applicationId: number, email: string, name: string, propertyName: string) => approveApplication(applicationId, email, name, propertyName);

    const cancleApp = (applicationId: number) => {
        cancelApplication(applicationId);
        setDialogOpen({ open: false, type: "" });
    };

    const closeApp = (applicationId: number) => {
        closeApplication(applicationId);
        setDialogOpen({ open: false, type: "" });
    };

    return (
        <div className="mb-5  rounded-2xl border bg-white">
            <div className="flex flex-col lg:flex-row justify-between items-start px-6 md:px-7 py-6 gap-6 lg:gap-8">
                {/* Property Info Section */}
                <div className="w-full lg:basis-[40%]">
                    <div className="my-2 flex md:hidden justify-end md:justify-start">
                        <div className="inline-block rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold text-primary-600">{dateTime}</div>
                    </div>
                    <div className="flex flex-col lg:flex-row gap-5 w-full lg:w-auto">
                        <Image
                            src={imgSrc}
                            alt={application.property.name}
                            width={200}
                            height={150}
                            className="rounded-xl object-cover w-full lg:w-50 h-37.5"
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            onError={() => setImgSrc("/placeholder.jpg")}
                        />
                        <div className="flex flex-col">
                            <div>
                                <div className="hidden my-2 md:flex justify-end md:justify-start">
                                    <div className="inline-block rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold text-primary-600">{dateTime}</div>
                                </div>
                                <h2 className="text-xl font-bold my-2">
                                    <Link
                                        href={`/search/${application.property.id}`}
                                        className="underline-offset-4 hover:underline"
                                    >
                                        {application.property.name}
                                    </Link>
                                </h2>
                                <div className="flex items-center mb-2 text-sm">
                                    <MapPin className="w-5 h-5 mr-1" />
                                    <div>
                                        <span>{`${application.property.location.address}`}</span>
                                        <div className="font-bold">{`${application.property.location.city}`}</div>
                                    </div>


                                </div>

                                {/* status and button */}
                                {userType === "tenant" && (
                                    <div className="flex gap-5 items-center mt-4">
                                        {application.status === "Approved" &&
                                            <div>
                                                <div>
                                                    {isToggleInfo && <InfoBox title="Application Approved" paragraph1="Agent has approved your application. You can now make contact" />}
                                                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold bg-green-100 text-green-800`}>
                                                        {application.status} <Check size={15} />
                                                    </span>
                                                </div>
                                            </div>

                                        }
                                        {application.status === "Pending" &&
                                            <div>
                                                {isToggleInfo && <InfoBox title="Application Pending" paragraph1="Agent has not approved your application yet. Wait for approval or cancel application." />}
                                                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold bg-secondary-800/25 text-primary-800`}>
                                                    {application.status} <Clock size={13} />
                                                </span>
                                            </div>
                                        }
                                        {application.status === "Denied" &&
                                            <div>
                                                {isToggleInfo && <InfoBox title="Application Denied" paragraph1="Agent did not approve/has denied your application." />}
                                                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold bg-red-100 text-red-700`}>
                                                    {application.status} <XCircle size={13} />
                                                </span>
                                            </div>

                                        }

                                        {(application.status === "Pending" || application.status === "Approved") &&
                                            <div>
                                                {isToggleInfo && <InfoBox title="Cancel Application" paragraph1="Will remove application from your applications list permanently, and agent will no longer be able to view it." />}
                                                <button
                                                    onClick={() => setDialogOpen({ open: true, type: "cancle" })}
                                                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold border border-red-300 text-red-600 transition-colors hover:bg-red-50`}
                                                >
                                                    Cancel {isCanclePending ? <Loader2 size={14} className="transform animate-spin" /> : <XCircle size={12} />}
                                                </button>
                                            </div>

                                        }
                                        {(dialogOpen.open && dialogOpen.type === "cancle") && <ConfirmActionDialog
                                            state={{ open: dialogOpen.open, action: setDialogOpen }}
                                            text={{ header: "Cancel Application", description: "Cancelling application will delete it and agent will no longer be able to view it." }}
                                            action={() => cancleApp(application.id)} />}

                                        {application.status === "Denied" &&
                                            <div>
                                                {isToggleInfo && <InfoBox title="Delete Application" paragraph1="Delete application to remove it permanently from your application list" />}
                                                <button
                                                    onClick={() => cancleApp(application.id)}
                                                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold bg-primary-200 transition-colors hover:bg-primary-300`}
                                                >
                                                    Delete {isCanclePending ? <Loader2 size={14} className="transform animate-spin" /> : ""}
                                                </button>
                                            </div>

                                        }

                                        {application.status === "Closed" &&
                                            <div>
                                                <button className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold bg-secondary-800 text-primary-800`}>
                                                    {application.status} <CheckCheck size={13} />
                                                </button>
                                                <div className="text-xs mt-1">
                                                    You&apos;re the new temporary owner of this property
                                                </div>
                                            </div>
                                        }
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Divider - visible only on desktop */}
                {/* <div className="hidden lg:block border-[0.5px] self-center border-primary-200 h-40" /> */}

                <div className="w-full lg:basis-[23%] md:border-l md:border-r border-primary-200 self-stretch md:px-3">
                    <div className="mt-3">
                        <div className="text-sm font-semibold flex min-h-6 justify-between gap-2 items-center">
                            <div>Fees</div>
                        </div>
                        <hr className="mt-2 border-border" />
                    </div>
                    <div className="font-semibold mt-3  flex items-center">
                        <div className="text-primary-600">₦{application.property.pricePerMonth.toLocaleString()}{" "}<span className="text-sm font-normal"> / month</span></div>
                    </div>
                    <div className="font-semibold  flex items-center">
                        <div className="text-primary-600">₦{(application.property.pricePerMonth * 12).toLocaleString()}{" "}<span className="text-sm font-normal"> / year</span></div>
                    </div>

                    <div className="font-semibold  flex items-center">
                        <div className="text-primary-600">₦{application.property.otherFees.toLocaleString()}{" "}<span className="text-sm font-normal"> / Other fees</span></div>
                    </div>
                    <div className="text-lg font-bold mt-3 flex items-center text-primary-600">
                        <div>₦{application.property.totalFee.toLocaleString()}{" "}<span className="text-sm ">/ Total</span></div>
                    </div>
                </div>

                {/* Divider - visible only on desktop */}
                {/* <div className="hidden lg:block border-[0.5px] self-center border-primary-200 h-40" /> */}

                {/* Contact Person Section */}
                <div className="flex flex-col justify-start gap-5 w-full lg:basis-3/12 ">
                    <div className="mt-3">
                        <div className="text-lg font-semibold flex justify-between gap-2 items-center">
                            <div className="flex gap-2 items-center text-sm"><UserCircle className="text-primary-500" /> {userType === "manager" ? "Tenant" : "Agent Contact"} </div>
                            {userType === "manager" &&
                                <div
                                    className="flex items-center gap-1 rounded-full bg-primary-100 px-2.5 py-1 text-xs font-bold text-primary-600">
                                    {application.status}
                                    {application.status === "Approved" && <Check size={15} />}
                                    {application.status === "Pending" && <Clock size={13} />}
                                    {application.status === "Closed" && <CheckCheck size={13} />}
                                </div>}
                        </div>
                        <hr className="mt-2 border-border" />
                    </div>
                    <div className="flex gap-4">
                        {userType === "tenant" &&
                            (<>
                                {(application.status === "Pending" || application.status === "Denied") ? (
                                    <>
                                        <div>
                                            <UserCircle className="text-secondary-800" />
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <div className="font-medium text-sm">
                                                Agent contact will be available when your application is approved
                                            </div>
                                        </div>
                                    </>) : (
                                    <>
                                        <div>
                                            <span aria-hidden className="flex size-11 items-center justify-center rounded-full bg-secondary-800 text-sm font-bold text-primary-800">
                                                {`${contactPerson.firstName[0] ?? ""}${contactPerson.lastName[0] ?? ""}`.toUpperCase()}
                                            </span>
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <div className="font-semibold">{contactPerson.firstName} {contactPerson.lastName}</div>
                                            <div className="text-sm flex items-center text-primary-600">
                                                <PhoneCall className="w-5 h-5 mr-2" />
                                                {contactPerson.phone}
                                            </div>
                                            <div className="text-sm flex items-center text-primary-600">
                                                <Mail className="w-5 h-5 mr-2" />
                                                {contactPerson.email}
                                            </div>
                                            <Link
                                                href={`/tenants/messages?applicationId=${application.id}`}
                                                className="mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold bg-primary-700 text-white transition-colors hover:bg-primary-800"
                                            >
                                                <span className="flex size-3.5 items-center justify-center">
                                                    <Mail className="size-3.5" />
                                                </span>
                                                Message {contactPerson.firstName}
                                            </Link>
                                        </div>
                                    </>
                                )}
                            </>
                            )}
                        {userType === "manager" && (
                            <>
                                <div>
                                    <span aria-hidden className="flex size-11 items-center justify-center rounded-full bg-secondary-800 text-sm font-bold text-primary-800">
                                        {`${contactPerson.firstName[0] ?? ""}${contactPerson.lastName[0] ?? ""}`.toUpperCase()}
                                    </span>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <div className="font-semibold">{application.name}</div>
                                    {application.status === "Approved" &&
                                        <div>
                                            <div className="text-sm flex items-center mb-2 text-primary-600">
                                                <PhoneCall className="w-5 h-5 mr-2" />
                                                {application.phoneNumber}
                                            </div>
                                            <div className="text-sm flex items-center text-primary-600">
                                                <Mail className="w-5 h-5 mr-2" />
                                                {application.email}
                                            </div>
                                            <Link
                                                href={`/managers/messages?applicationId=${application.id}`}
                                                className="mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold bg-primary-700 text-white transition-colors hover:bg-primary-800"
                                            >
                                                <span className="flex size-3.5 items-center justify-center">
                                                    <Mail className="size-3.5" />
                                                </span>
                                                Message {application.name.split(" ")[0]}
                                            </Link>
                                        </div>
                                    }
                                    {application.status === "Pending" && <div className="font-medium text-sm">
                                        Accept this application to see its contact info
                                    </div>
                                    }

                                    {application.status === "Closed" &&
                                        <div className="font-medium text-sm flex gap-2 items-center">
                                            <div className="rounded-full bg-secondary-800 p-1.5 text-primary-800"><StarIcon size={17} /></div>  New temporary owner of property
                                        </div>
                                    }
                                </div>
                            </>
                        )}
                    </div>

                    {/*buttons */}
                    {userType === "manager" && (
                        <div className="flex gap-5 items-center mt-1 mb-3">
                            {(application.status !== "Approved" && application.status !== "Closed") && (
                                <div>
                                    {isToggleInfo && <InfoBox title="Pending Application" paragraph1="Accept application to see tenant contacts. Tenant will also be notified of your decision." />}
                                    <button
                                        onClick={() => acceptApplication(application.id, application.email, application.name, application.property.name)}
                                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold bg-secondary-800 text-primary-800 transition-colors hover:bg-secondary-600`}
                                    >
                                        Accept {isPending ? <Loader2 className="transform animate-spin" size={13} /> : <Clock size={13} />}
                                    </button>
                                </div>
                            )}

                            {application.status === "Approved" && (
                                <>
                                    <div>
                                        {isToggleInfo && <InfoBox title="Close Listing" paragraph1="Click this only if you have finalized the deal with tenant." paragraph2="This will remove your property from the market list and decline all other pending or previously approved applications for this property" />}
                                        <button
                                            onClick={() => setDialogOpen({ open: true, type: "close" })}
                                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold bg-primary-700 text-white transition-colors hover:bg-primary-800`}>
                                            Close  {isClosePending ? <Loader2 className="transform animate-spin" size={13} /> : <CheckCheck size={13} />}
                                        </button>
                                    </div>

                                    {(dialogOpen.open && dialogOpen.type === "close") && <ConfirmActionDialog
                                        state={{ open: dialogOpen.open, action: setDialogOpen }}
                                        text={{ header: "Close Application", description: "Closing application will remove your property from the market listing and decline other Pending/Approved applications for this property" }}
                                        action={() => closeApp(application.id)} />}
                                </>
                            )}

                            {application.status !== "Closed" && (
                                <>
                                    <div>
                                        {isToggleInfo && <InfoBox title="Decline Application" paragraph1="Click this to remove this application permanently from your application list." paragraph2="Tenant will also be notified of your decision." />}
                                        <button
                                            onClick={() => setDialogOpen({ open: true, type: "decline" })}
                                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold border border-red-300 text-red-600 transition-colors hover:bg-red-50`}>
                                            Decline {isCanclePending ? <Loader2 className="transform animate-spin" size={13} /> : <XCircle size={12} />}
                                        </button>
                                    </div>

                                    {(dialogOpen.open && dialogOpen.type === "decline") && <ConfirmActionDialog
                                        state={{ open: dialogOpen.open, action: setDialogOpen }}
                                        text={{ header: "Decline Application", description: "Declining application will remove it from your list permanently." }}
                                        action={() => cancleApp(application.id)} />}
                                </>)
                            }

                        </div>
                    )}
                </div>
            </div>

            {userType === "tenant" && <hr className="mb-4 text-primary-300" />}
            {children}
        </div >
    );
};

export default ApplicationCard;

