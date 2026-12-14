"use client"
import { Bath, Bed, Heart, House, InfoIcon, Loader2, MapPin, Pen, Trash } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "@/components/ui/hover-card"
import { useState } from "react";
import { resolveMediaUrl } from "@/lib/utils";
import { ConfirmActionDialog } from "./ConfirmActionDialog";
import useMe from "@/hooks/auth/useMe";
import useCreatePayment from "@/hooks/payments/useCreatePayment";
import useDeleteProperty from "@/hooks/properties/useDeleteProperty";
import { parseMedia } from "@/utils/helpers/media";
import type { propertyResponseType } from "@/utils/types";

export type CardProps = {
    property: propertyResponseType;
    isFavorite?: boolean;
    showFavoriteButton?: boolean;
    propertyLink?: string;
    onFavoriteToggle?: () => void;
};

const Card = ({
    property,
    isFavorite,
    showFavoriteButton = true,
    propertyLink,
    onFavoriteToggle,
}: CardProps) => {

    const resolvedMedia = parseMedia(property.mediaUrls).map((item) => {
        return { ...item, key: resolveMediaUrl(item.key) }
    })

    const imageMedia = resolvedMedia.filter((item) => item.mediaType === "image");

    const { data: me } = useMe()
    const user = me?.data
    // "Retry Payment": a new Paystack checkout for the listing fee
    const { mutate: createPayment, isPending } = useCreatePayment()
    const { mutate: deleteProperty, isPending: isDeletePending } = useDeleteProperty()
    const [dialogOpen, setDialogOpen] = useState({ open: false, type: "" })

    const deletePropertyFun = () => {
        deleteProperty(property.id)
        setDialogOpen({ open: false, type: "" })
    }

    let statusColor;
    if (property.availStatus) {
        statusColor = "bg-white";
        if (property.pendingStatus) {
            statusColor = "bg-blue-200"
        } else {
            statusColor = "bg-white"
        }
    }
    else {
        statusColor = "bg-orange-200";
    }
    return (
        <div className={`${statusColor} rounded-xl overflow-hidden shadow-lg w-full mb-5`}>
            <div className="relative">
                <div className="w-full h-48 relative">
                    <Image
                        src={imageMedia[0]?.key ?? "/placeholder.jpg"}
                        alt={property.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    // unoptimized
                    // onError={() => setImgSrc("/placeholder.jpg")}
                    />
                    {property.pendingStatus &&
                        <div className="flex justify-between items-center absolute top-2.5 px-5 w-full">
                            <HoverCard openDelay={10} closeDelay={100}>
                                <HoverCardTrigger asChild>
                                    <div className={`${statusColor} cursor-pointer p-1.5 rounded-full text-primary-500`}><InfoIcon size={20} /></div>
                                </HoverCardTrigger>
                                <HoverCardContent className="flex w-64 flex-col gap-0.5 bg-white p-2.5 border-primary-300">
                                    <span className="font-semibold inline text-primary-700  text-xs rounded mb-0.5">Pending</span>
                                    <div className="text-xs">This property is not live yet due to incomplete payment.</div>
                                    <div className="text-xs mt-0.5">Complete payment to go live.</div>
                                </HoverCardContent>
                            </HoverCard>
                            <button
                                disabled={isPending}
                                onClick={() => createPayment({ type: "property", propertyId: property.id })}
                                className="px-2 py-1 rounded-xl bg-primary-100 text-[11px] cursor-pointer text-center">
                                {isPending ? <Loader2 size={14} className="transform animate-spin" /> : "Retry Payment"}
                            </button>
                        </div>
                    }

                    {!property.availStatus &&
                        <HoverCard openDelay={10} closeDelay={100}>
                            <HoverCardTrigger asChild>
                                <div className={`absolute  top-2.5 left-4 ${statusColor} cursor-pointer p-1.5 rounded-full  text-primary-500`}><InfoIcon size={20} /></div>
                            </HoverCardTrigger>
                            <HoverCardContent className="flex w-64 flex-col gap-0.5 bg-white p-2.5 border-primary-300">
                                <span className="font-semibold inline text-primary-700  text-xs rounded mb-0.5">Engaged</span>
                                <div className="text-xs">This means the agent has started accepting applications for this property.</div>
                                <div className="text-xs mt-0.5">Chances of getting it is 50/50.</div>
                            </HoverCardContent>
                        </HoverCard>}

                    {user?.role === "manager" && user.id === property.managerId &&
                        <div className="absolute  bottom-2.5 right-4 flex gap-3">
                            <Link href={`/managers/properties/${property.id}`} className="p-2 bg-black  inset-0  opacity-50 cursor-pointer rounded-full border border-primary-100"><Pen size={17} className="text-white" /></Link>
                            <button onClick={() => setDialogOpen({ open: true, type: "delete" })} className="p-2 bg-black  inset-0  opacity-50 cursor-pointer rounded-full border border-primary-100">  {isDeletePending ? <Loader2 size={14} className="transform animate-spin text-white" /> : <Trash size={17} className="text-white" />}</button>
                        </div>}
                    {(dialogOpen.open && dialogOpen.type === "delete") && <ConfirmActionDialog
                        state={{ open: dialogOpen.open, action: setDialogOpen }}
                        text={{ header: "Delete Property", description: "This action cannot be reversed, are you sure?" }}
                        action={deletePropertyFun} />}
                </div>

                {showFavoriteButton && (
                    <button
                        className="absolute bottom-4 right-4 bg-white hover:bg-white/90 rounded-full p-2 cursor-pointer"
                        onClick={onFavoriteToggle}
                    >
                        <Heart
                            className={`w-5 h-5 ${isFavorite ? "text-red-500 fill-red-500" : "text-gray-600"
                                }`}
                        />
                    </button>
                )}
            </div>
            <div className="p-4">
                <h2 className="text-xl font-bold mb-1">
                    {propertyLink ? (
                        <Link
                            href={propertyLink}
                            className=" hover:text-secondary-800"
                            scroll={false}
                        >
                            {property.name.length > 25 ? property.name.slice(0, 25) + "..." : property.name}
                        </Link>
                    ) : (
                        property.name
                    )}
                </h2>
                <p className="text-gray-600 mb-2 flex gap-1 items-center">
                    <MapPin size={17} />  {property?.location?.address}
                </p>
                <div className="flex justify-between items-center">
                    {/* <div className="flex items-center mb-2">
                        <Star className="w-4 h-4 text-yellow-400 mr-1" />
                        <span className="font-semibold">
                            {property.averageRating.toFixed(1)}
                        </span>
                        <span className="text-gray-600 ml-1">
                            ({property.numberOfReviews} Reviews)
                        </span>
                    </div> */}
                    <div className="text-xl font-bold mb-3 flex items-center">
                        <div>
                            <Image src="/naira-gray.png" alt="" width={1000} height={1000} className="w-6" />
                        </div>
                        <div>
                            {Math.round(property.pricePerMonth) * 12}{" "}
                            <span className="text-gray-600 text-base font-normal"> /year</span>
                        </div>

                    </div>
                </div>
                <hr className={` ${property.availStatus ? "text-primary-200" : "text-primary-300"}`} />
                <div className="flex justify-between items-center gap-4 text-gray-600 mt-5">
                    <span className="flex items-start">
                        <Bed className="w-5 h-5 mr-2" />
                        {property.beds} Bed
                    </span>
                    <span className="flex items-start">
                        <Bath className="w-5 h-5 mr-2" />
                        {property.baths} Bath
                    </span>
                    <span className="flex items-start">
                        <House className="w-5 h-5 mr-2" />
                        {property.squareFeet} sq ft
                    </span>
                </div>
            </div>
        </div>
    );
};

export default Card;