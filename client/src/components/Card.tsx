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
        return { ...item, key: resolveMediaUrl(item.url) }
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

    return (
        <div className="group/card mb-5 w-full overflow-hidden rounded-2xl border bg-white transition-shadow hover:shadow-lg">
            <div className="relative">
                <div className="relative h-56 w-full overflow-hidden">
                    <Image
                        src={imageMedia[0]?.key ?? "/placeholder.jpg"}
                        alt={property.name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover/card:scale-105 motion-reduce:transform-none"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    // unoptimized
                    // onError={() => setImgSrc("/placeholder.jpg")}
                    />
                    {property.pendingStatus &&
                        <div className="absolute top-3 flex w-full items-center justify-between px-3">
                            <HoverCard openDelay={10} closeDelay={100}>
                                <HoverCardTrigger asChild>
                                    <button type="button" className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold shadow-sm"><InfoIcon size={14} /> Pending</button>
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
                                className="rounded-full bg-secondary-800 px-3 py-1.5 text-center text-xs font-bold text-primary-800 shadow-sm hover:bg-secondary-600">
                                {isPending ? <Loader2 size={14} className="transform animate-spin" /> : "Retry Payment"}
                            </button>
                        </div>
                    }

                    {!property.availStatus && !property.pendingStatus &&
                        <HoverCard openDelay={10} closeDelay={100}>
                            <HoverCardTrigger asChild>
                                <button type="button" className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold shadow-sm"><InfoIcon size={14} /> Engaged</button>
                            </HoverCardTrigger>
                            <HoverCardContent className="flex w-64 flex-col gap-0.5 bg-white p-2.5 border-primary-300">
                                <span className="font-semibold inline text-primary-700  text-xs rounded mb-0.5">Engaged</span>
                                <div className="text-xs">This means the agent has started accepting applications for this property.</div>
                                <div className="text-xs mt-0.5">Chances of getting it is 50/50.</div>
                            </HoverCardContent>
                        </HoverCard>}

                    {user?.role === "manager" && user.id === property.managerId &&
                        <div className="absolute right-3 bottom-3 flex gap-2">
                            <Link href={`/managers/properties/edit/${property.id}`} aria-label="Edit property" className="rounded-full bg-white p-2.5 shadow-sm transition-colors hover:bg-secondary-800"><Pen size={16} /></Link>
                            <button onClick={() => setDialogOpen({ open: true, type: "delete" })} aria-label="Delete property" className="rounded-full bg-white p-2.5 text-red-600 shadow-sm transition-colors hover:bg-red-50">{isDeletePending ? <Loader2 size={16} className="animate-spin" /> : <Trash size={16} />}</button>
                        </div>}
                    {(dialogOpen.open && dialogOpen.type === "delete") && <ConfirmActionDialog
                        state={{ open: dialogOpen.open, action: setDialogOpen }}
                        text={{ header: "Delete Property", description: "This action cannot be reversed, are you sure?" }}
                        action={deletePropertyFun} />}
                </div>

                {showFavoriteButton && (
                    <button
                        aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
                        className="absolute right-3 bottom-3 cursor-pointer rounded-full bg-white p-2.5 shadow-sm hover:bg-white/90"
                        onClick={onFavoriteToggle}
                    >
                        <Heart
                            className={`w-5 h-5 ${isFavorite ? "text-red-500 fill-red-500" : "text-gray-600"
                                }`}
                        />
                    </button>
                )}
            </div>
            <div className="p-5">
                <h2 className="mb-1 truncate text-lg font-bold">
                    {propertyLink ? (
                        <Link
                            href={propertyLink}
                            className="underline-offset-4 hover:underline"
                            scroll={false}
                        >
                            {property.name.length > 25 ? property.name.slice(0, 25) + "..." : property.name}
                        </Link>
                    ) : (
                        property.name
                    )}
                </h2>
                <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MapPin size={15} className="shrink-0" /> <span className="truncate">{property?.location?.address}</span>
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
                    <p className="mt-4 text-2xl font-bold tracking-tight">
                        ₦{(Math.round(property.pricePerMonth) * 12).toLocaleString()}
                        <span className="text-sm font-medium tracking-normal text-muted-foreground"> /year</span>
                    </p>
                </div>
                <div className="mt-4 flex items-center justify-between gap-4 border-t pt-4 text-sm font-semibold text-primary-600">
                    <span className="flex items-center gap-1.5">
                        <Bed className="size-4" />
                        {property.beds} Bed
                    </span>
                    <span className="flex items-center gap-1.5">
                        <Bath className="size-4" />
                        {property.baths} Bath
                    </span>
                    <span className="flex items-center gap-1.5">
                        <House className="size-4" />
                        {property.squareFeet} sq ft
                    </span>
                </div>
            </div>
        </div>
    );
};

export default Card;