<<<<<<< HEAD
"use client"
import { Bath, Bed, Heart, House, InfoIcon, Loader2, MapPin, Pen, Star, Trash } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "@/components/ui/hover-card"
import { useAppSelector } from "@/state/store";
import { toast } from "sonner";
import { startTransition, useActionState, useEffect, useState } from "react";
import { openPaystackModal, resolveMediaUrl } from "@/lib/utils";
import { retryPayment } from "@/lib/actions/payment";
import { ActionState, deleteProperty } from "@/lib/actions/property";
import { divide } from "lodash";
import { ConfirmActionDialog } from "./ConfirmActionDialog";

const Card = ({
    property,
    isFavorite,
    showFavoriteButton = true,
    propertyLink,
    onFavoriteToggle,
}: CardProps) => {


    const prevState: ActionState = { success: false, email: "", ref: "", amount: 0, error: null, fieldErrors: null }

    const media = property.mediaUrls !== "" ? JSON.parse(property.mediaUrls) : []


    const resolvedMedia = media.map((item) => {
        return { ...item, key: resolveMediaUrl(item.key) }
    })

    const imageMedia = resolvedMedia.filter((item) => item.mediaType === "image");
    const videoMedia = resolvedMedia.filter((item) => item.mediaType === "video");

    const [state, retryAction, isPending] = useActionState(retryPayment, prevState)
    const [deleteState, deleteAction, isDeletePending] = useActionState(deleteProperty, null)
    const user = useAppSelector((state) => state.global.authUser);
    const [dialogOpen, setDialogOpen] = useState({ open: false, type: "" })


    useEffect(() => {
        const handlePaymentFlow = async () => {
            if (state.success) {
                toast.success("Proceed to payment");

                await openPaystackModal({
                    email: state.email,
                    // Parentheses ensure correct calculation: amount * 100 (kobo conversion)
                    amountInKobo: (state.amount || 0) * 100,
                    reference: state.ref,
                    publicKey: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY,
                    onSuccess: (transaction) => {
                        // Redirect to server-side verification page on success
                        window.location.href = `/payment/verify/property?reference=${transaction.reference}`;
                    },
                    onCancel: () => {
                        // Handle user closing/canceling the modal
                        alert("Payment was cancelled.");
                        window.location.href = `/payment/verify/property?reference=reference`;
                    },
                });
            } else if (!state.success && state.error !== null) {
                toast.error(state.error);
            }
        };
        handlePaymentFlow();
    }, [state]);

    useEffect(() => {
        if (deleteState?.success) {
            toast.success("Property Deleted", {
                action: {
                    label: "x",
                    onClick: () => { }
                },
            })
        } else if (deleteState?.error) {
            toast.error(deleteState.error)
        }
    }, [deleteState])

    const retryPaymentFun = async (email: string, mId: number, pId: string) => {
        startTransition(() => {
            retryAction({ email, mId, pId })
        })
    }

    const deletePropertyFun = async (id: string, mediaKeys: string[], reservedMedia: { key: string, mediaType: string }) => {
        startTransition(() => {
            deleteAction({ id, mediaKeys, reservedMedia })
        })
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
                        src={imageMedia.length > 0 ? imageMedia[0].key : "/placeholder.jpg"}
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
                                onClick={() => retryPaymentFun(user.email, user.id, property.id)}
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

                    {user.role === "manager" &&
                        <div className="absolute  bottom-2.5 right-4 flex gap-3">
                            <Link href={`/managers/properties/${property.id}`} className="p-2 bg-black  inset-0  opacity-50 cursor-pointer rounded-full border border-primary-100"><Pen size={17} className="text-white" /></Link>
                            <button onClick={() => setDialogOpen({ open: true, type: "delete" })} className="p-2 bg-black  inset-0  opacity-50 cursor-pointer rounded-full border border-primary-100">  {isDeletePending ? <Loader2 size={14} className="transform animate-spin text-white" /> : <Trash size={17} className="text-white" />}</button>
                        </div>}
                    {(dialogOpen.open && dialogOpen.type === "delete") && <ConfirmActionDialog
                        state={{ open: dialogOpen.open, action: setDialogOpen }}
                        text={{ header: "Delete Property", description: "This action cannot be reversed, are you sure?" }}
                        action={() => deletePropertyFun(property.id, media.map((item) => item.key), imageMedia[0])} />}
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
                            {property.pricePerMonth.toFixed(0) * 12}{" "}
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

=======
"use client"
import { Bath, Bed, Heart, House, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const Card = ({
    property,
    isFavorite,
    showFavoriteButton = true,
    propertyLink,
    onFavoriteToggle
}: CardProps) => {



    // const [imgSrc, setImgSrc] = useState(
    //     property.photoUrls?.[0] || "/placeholder.jpg"
    // );

    return (
        <div className="bg-white rounded-xl overflow-hidden shadow-lg w-full mb-5">
            <div className="relative">
                <div className="w-full h-48 relative">
                    <Image
                        src="/placeholder.jpg"
                        alt={property.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    // onError={() => setImgSrc("/placeholder.jpg")}
                    />
                </div>
                <div className="absolute bottom-4 left-4 flex gap-2">
                    {property.isPetsAllowed && (
                        <span className="bg-white/80 text-black text-xs font-semibold px-2 py-1 rounded-full">
                            Pets Allowed
                        </span>
                    )}
                    {property.isParkingIncluded && (
                        <span className="bg-white/80 text-black text-xs font-semibold px-2 py-1 rounded-full">
                            Parking Included
                        </span>
                    )}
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
                            className="hover:underline hover:text-blue-600"
                            scroll={false}
                        >
                            {property.name}
                        </Link>
                    ) : (
                        property.name
                    )}
                </h2>
                <p className="text-gray-600 mb-2">
                    {property?.location?.address}, {property?.location?.city}
                </p>
                <div className="flex justify-between items-center">
                    <div className="flex items-center mb-2">
                        <Star className="w-4 h-4 text-yellow-400 mr-1" />
                        <span className="font-semibold">
                            {property.averageRating.toFixed(1)}
                        </span>
                        <span className="text-gray-600 ml-1">
                            ({property.numberOfReviews} Reviews)
                        </span>
                    </div>
                    <p className="text-lg font-bold mb-3">
                        ${property.pricePerMonth.toFixed(0)}{" "}
                        <span className="text-gray-600 text-base font-normal"> /month</span>
                    </p>
                </div>
                <hr />
                <div className="flex justify-between items-center gap-4 text-gray-600 mt-5">
                    <span className="flex items-center">
                        <Bed className="w-5 h-5 mr-2" />
                        {property.beds} Bed
                    </span>
                    <span className="flex items-center">
                        <Bath className="w-5 h-5 mr-2" />
                        {property.baths} Bath
                    </span>
                    <span className="flex items-center">
                        <House className="w-5 h-5 mr-2" />
                        {property.squareFeet} sq ft
                    </span>
                </div>
            </div>
        </div>
    );
};

>>>>>>> dc674329f07e3ad51545dfaf9c7f724d1d01481a
export default Card;