"use client";

import { Property } from "@/lib/types/prismaTypes";
import { AmenityEnum, HighlightEnum } from "@/lib/constants";
import React, { startTransition, useActionState, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { updatePropertyData, deleteMediaAction } from "@/lib/actions/updateProperty";
import { validatePropertyInput } from "@/lib/actions/property";
import { toast } from "sonner";
import { Loader2, X, ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { FilePond, registerPlugin } from "react-filepond";
import { FilePondFile } from "filepond";
import "filepond/dist/filepond.min.css";
import "filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css";
import FilePondPluginImagePreview from "filepond-plugin-image-preview";
import { resolveMediaUrl, uploadMediaToR2 } from "@/lib/utils";
import CustomLoader from "@/components/CustomLoader";
import InfoBox from "@/components/InfoBox";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import Image from "next/image";

// Register the Image Preview plugin globally
registerPlugin(FilePondPluginImagePreview);

interface EditPropertyFormProps {
    property: Property;
}

const EditPropertyForm = ({ property }: EditPropertyFormProps) => {
    const router = useRouter();

    const [authUser, setAuthUser] = useState(null);
    const [name, setName] = useState(property?.name ?? "");
    const [description, setDescriptions] = useState(property?.description ?? "");
    const [pricePerM, setPricePerM] = useState(Number(property?.pricePerMonth) || 0);
    const [otherFees, setOtherFees] = useState(Number(property?.otherFees) || 0);
    const [totalFees, setTotalFees] = useState(0);
    const [pets, setPets] = useState(Boolean(property?.isPetsAllowed));
    const [parking, setParking] = useState(Boolean(property?.isParkingIncluded));
    const [active, setActive] = useState(Boolean(property?.activeStatus));
    const [tempFileStorage, setTempFileStorage] = useState<any[]>([]);

    // Existing media already stored for this property
    const [existingMedia, setExistingMedia] = useState<any[]>(
        property?.mediaUrls && property.mediaUrls !== ""
            ? JSON.parse(property.mediaUrls)
            : []
    );


    // Media slideshow dialog state
    const [mediaDialogOpen, setMediaDialogOpen] = useState(false);
    const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);

    // Delete media action state (useActionState pattern like cancelApp in ApplicationCard)
    const [deleteMediaState, deleteMediaActionFn, isDeleteMediaPending] = useActionState(
        deleteMediaAction,
        null
    );
    const [deleteMediaKeyToRemove, setDeleteMediaKeyToRemove] = useState<string | null>(null);

    let [state, formAction, isPending] = useActionState(
        async (_prev: unknown, formData: FormData) => {
            try {
                const result = await validatePropertyInput(formData);
                if (result.fieldErrors) {
                    return result;
                }


                // Upload any newly added media to R2
                const media = await uploadMediaToR2(tempFileStorage, existingMedia);
                if (!media.success) {
                    toast.error(media.error, {
                        duration: Infinity,
                        action: {
                            label: "X",
                            onClick: () => { },
                        },
                    });
                    return;
                }

                // Keep existing media and append any newly uploaded media
                const allMedia = [...existingMedia, ...(media.data ?? [])];
                formData.append("mediaUrls", JSON.stringify(allMedia));

                const updatedFormData = { ...result.data, mediaUrls: JSON.stringify(allMedia) }

                const saveProperty = await updatePropertyData(property.id, updatedFormData);

                if (saveProperty.success) {
                    toast.success("Property updated successfully");
                    router.push(`/managers/properties/${property.id}`);
                } else {
                    toast.error(saveProperty.error, {
                        duration: Infinity,
                        action: {
                            label: "X",
                            onClick: () => { },
                        },
                    });
                    return;
                }
            } catch (error) {
                toast.error("Update Error. Try again", {
                    duration: Infinity,
                    action: {
                        label: "X",
                        onClick: () => { },
                    },
                });
                return;
            }
        },
        null
    );

    const getAuth = async () => {
        try {
            const { getAuthUser } = await import("@/lib/actions/user");
            const result = await getAuthUser();
            setAuthUser(result);
        } catch (err) {
            setAuthUser(null);
        }
    };

    useEffect(() => {
        getAuth();
    }, []);

    useEffect(() => {
        const result = pricePerM * 12 + otherFees;
        setTotalFees(result);
    }, [pricePerM, otherFees]);

    useEffect(() => {
        if (deleteMediaState?.success) {
            toast.success("Media deleted");
            setExistingMedia((prev) =>
                prev.filter((item) => item.key !== deleteMediaKeyToRemove)
            );
            setDeleteMediaKeyToRemove(null);
        } else if (deleteMediaState?.error) {
            toast.error(deleteMediaState.error, {
                duration: Infinity,
                action: { label: "X", onClick: () => { } },
            });
        }
    }, [deleteMediaState]);

    const handleDeleteMedia = (key: string) => {
        setDeleteMediaKeyToRemove(key);
        startTransition(() => {
            deleteMediaActionFn({ id: property.id, key, mediaList: existingMedia });
        });
    };

    if (isPending) {
        return (
            <CustomLoader>
                <div className="w-full sand-700 text-center">Updating property...</div>
                <div className="text-[11px] sand-500 text-center">
                    This might take a minute or two depending on media size
                </div>
                <div className="text-[11px] sand-500 text-center">
                    Do not close this page
                </div>
            </CustomLoader>
        );
    }

    return (
        <>
            <div className="dashboard-container">
                <div className="bg-white rounded-xl py-6 px-3 md:px-6">
                    <form action={formAction} className="px-1 space-y-10">
                        {/* Basic Information */}
                        <div>
                            <h2 className="text-lg font-semibold mb-4">Basic Information</h2>
                            <div className="space-y-4">
                                <Input name="managerId" type="hidden" defaultValue={authUser?.data?.id} />

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className='text-sm font-semibold mb-2 block text-primary-600'>Property Type</label>
                                        <select
                                            className='w-full p-2 shadow text-primary-700 m-0 text-sm'
                                            name='propertyType'
                                            defaultValue={property?.propertyType ?? ""}
                                            required
                                        >
                                            <option value="room">Single Room</option>
                                            <option value="two rooms">Two Rooms</option>
                                            <option value="self contain">Self Contain</option>
                                            <option value="flat">Flat</option>
                                            <option value="boys squaters">Boys Squaters</option>
                                        </select>
                                        {state?.fieldErrors?.propertyType && (
                                            <p className="text-xs mt-2 md:max-w-[250px] font-semibold text-red-400">{state?.fieldErrors.propertyType}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className='text-sm font-semibold mb-2 block text-primary-600'>Property name</label>
                                        <Input
                                            onChange={(e) => setName(e.target.value)}
                                            name='name'
                                            placeholder="e.g Main checking"
                                            value={name}
                                            className="border-0 shadow text-sm focus:border-2 focus:border-secondary-800"
                                        />
                                        {state?.fieldErrors?.name && (
                                            <p className="text-xs mt-2 md:max-w-[250px] font-semibold text-red-400">{state?.fieldErrors.name}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Photos */}
                                <div>
                                    <div className='text-sm font-semibold mb-2 text-primary-600 flex justify-between'>
                                        <span>Property Photos</span>
                                    </div>
                                    {existingMedia.length > 0 && (
                                        <div className="grid grid-cols-4 md:grid-cols-8 gap-1 mb-4">
                                            {existingMedia.map((item: any, idx: number) => {
                                                const url = resolveMediaUrl(item.key);
                                                const isVideo = item.mediaType === "video";
                                                return (
                                                    <div
                                                        key={idx}
                                                        className="relative w-16 h-16 bg-gray-100 rounded overflow-hidden border border-gray-200 cursor-pointer group"
                                                        onClick={() => {
                                                            setSelectedMediaIndex(idx);
                                                            setMediaDialogOpen(true);
                                                        }}
                                                    >
                                                        {url ? (
                                                            isVideo ? (
                                                                <video
                                                                    src={url}
                                                                    alt="existing property video"
                                                                    className="w-full h-full object-cover"
                                                                    playsInline
                                                                    muted
                                                                />
                                                            ) : (
                                                                <img
                                                                    src={url}
                                                                    alt="existing property photo"
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            )
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
                                                                {isVideo ? "Video" : "Photo"}
                                                            </div>
                                                        )}
                                                        <button
                                                            type="button"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleDeleteMedia(item.key);
                                                            }}
                                                            className="absolute top-1 right-1 bg-red-500/90 text-white rounded-full p-1 hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
                                                            aria-label="Delete media"
                                                        >
                                                            {isDeleteMediaPending ? <Loader2 size={14} className="transform animate-spin" /> : <X size={10} />}
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                    <FilePond
                                        onupdatefiles={(fileItems) => {
                                            // Extract valid browser File objects safely
                                            const rawFiles = fileItems
                                                .map((item) => item.file)
                                                .filter((file): file is File => file instanceof File);
                                            setTempFileStorage(rawFiles);
                                        }}
                                        // Enable multiple files
                                        allowMultiple={true}
                                        maxFiles={12}
                                        // Restrict to images and videos only
                                        acceptedFileTypes={["image/*", "video/*"]}
                                        storeAsFile={false}
                                        // UI Configurations
                                        name="photoUrls"
                                        labelIdle='Drag & Drop your images/videos or <span class="filepond--label-action">Browse</span>'
                                        imagePreviewMaxHeight={200}
                                    />
                                    {state?.fieldErrors?.photoUrls && (
                                        <p className='text-primary-700 mt-1 text-sm flex gap-1 items-center'>{state?.fieldErrors?.photoUrls}</p>
                                    )}
                                </div>

                                <div className="mb-2">
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>Description</label>
                                    <Textarea
                                        onChange={(e) => setDescriptions(e.target.value)}
                                        name="description"
                                        value={description}
                                        className="border-0 shadow text-sm focus:border-2 focus:border-secondary-800"
                                        placeholder="e.g A nice flat..."
                                    />
                                    {state?.fieldErrors?.description && (
                                        <p className="text-xs mt-2 md:max-w-[250px] font-semibold text-red-400">{state?.fieldErrors.description}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <hr className="my-6 border-gray-200" />

                        {/* Property Details */}
                        <div className="space-y-6">
                            <h2 className="text-lg font-semibold mb-4">
                                Property Details <span className="text-xs">(Optional)</span>
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>Number of Beds</label>
                                    <Input
                                        type="number"
                                        name='beds'
                                        defaultValue={property?.beds ?? undefined}
                                        className="border-0 shadow text-sm focus:border-2 focus:border-secondary-800"
                                        min={0}
                                        max={10}
                                    />
                                    {state?.fieldErrors?.beds && (
                                        <p className="text-xs mt-2 md:max-w-[250px] font-semibold text-red-400">{state?.fieldErrors.beds}</p>
                                    )}
                                </div>
                                <div>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>Number of Baths</label>
                                    <Input
                                        type="number"
                                        name='baths'
                                        defaultValue={property?.baths ?? undefined}
                                        className="border-0 shadow text-sm focus:border-2 focus:border-secondary-800"
                                        min={0}
                                        max={10}
                                    />
                                    {state?.fieldErrors?.baths && (
                                        <p className="text-xs mt-2 md:max-w-[250px] font-semibold text-red-400">{state?.fieldErrors.baths}</p>
                                    )}
                                </div>
                                <div>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>Square Feet</label>
                                    <Input
                                        type="number"
                                        name='squareFeet'
                                        defaultValue={property?.squareFeet ?? undefined}
                                        className="border-0 shadow text-sm focus:border-2 focus:border-secondary-800"
                                        min={0}
                                    />
                                    {state?.fieldErrors?.squareFeet && (
                                        <p className="text-xs mt-2 md:max-w-[250px] font-semibold text-red-400">{state?.fieldErrors.squareFeet}</p>
                                    )}
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                <div>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>Pets Allowed</label>
                                    <Switch
                                        checked={pets}
                                        onCheckedChange={() => setPets(!pets)}
                                        className="cursor-pointer bg-primary-300 data-[state=unchecked]:bg-primary-300 data-[state=checked]:bg-secondary-800"
                                    />
                                    <input type="hidden" name='isPetsAllowed' defaultValue={pets} />
                                </div>
                                <div>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>Parking Included</label>
                                    <Switch
                                        checked={parking}
                                        onCheckedChange={() => setParking(!parking)}
                                        className="cursor-pointer data-[state=unchecked]:bg-primary-300 data-[state=checked]:bg-secondary-800"
                                    />
                                    <input type="hidden" name='isParkingIncluded' defaultValue={parking} />
                                </div>
                            </div>
                        </div>

                        <hr className="my-6 border-gray-200" />

                        {/* Amenities and Highlights */}
                        <div>
                            <h2 className="text-lg font-semibold mb-4">
                                Amenities and Highlights <span className="text-xs">(Optional)</span>
                            </h2>
                            <div className="space-y-6">
                                <div className='mb-4'>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>Amenities</label>
                                    <div className='flex flex-wrap gap-2 md:grid md:grid-cols-4 p-2 shadow text-primary-700 m-0'>
                                        {Object.values(AmenityEnum).map((item) => (
                                            <div key={item} className="flex items-center space-x-3">
                                                <Checkbox
                                                    id={item}
                                                    name="amenities"
                                                    value={item}
                                                    defaultChecked={(property?.amenities as string[] ?? []).includes(item)}
                                                    className="data-[state=checked]:bg-secondary-800 data-[state=checked]:text-white"
                                                />
                                                <Label htmlFor={item} className="text-sm font-normal normal-case cursor-pointer select-none">
                                                    {item}
                                                </Label>
                                            </div>
                                        ))}
                                    </div>
                                    {state?.fieldErrors?.amenities && (
                                        <p className='text-primary-700 mt-1 text-sm flex gap-1 items-center'>{state?.fieldErrors?.amenities}</p>
                                    )}
                                </div>
                                <div className='mb-4'>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>Highlights</label>
                                    <div className='flex flex-wrap gap-2 md:grid md:grid-cols-4 p-2 shadow text-primary-700 m-0'>
                                        {Object.values(HighlightEnum).map((item) => (
                                            <div key={item} className="flex items-center space-x-2">
                                                <Checkbox
                                                    id={item}
                                                    name="highlights"
                                                    value={item}
                                                    defaultChecked={(property?.highlights as string[] ?? []).includes(item)}
                                                    className="data-[state=checked]:bg-secondary-800 data-[state=checked]:text-white"
                                                />
                                                <Label htmlFor={item} className="text-sm font-normal normal-case cursor-pointer select-none">
                                                    {item}
                                                </Label>
                                            </div>
                                        ))}
                                    </div>
                                    {state?.fieldErrors?.highlights && (
                                        <p className='text-primary-700 mt-1 text-sm flex gap-1 items-center'>{state?.fieldErrors?.highlights}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <hr className="my-6 border-gray-200" />

                        {/* Fees */}
                        <div className="space-y-6">
                            <h2 className="text-lg font-semibold mb-4">Fees</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                <div>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>Price per Month</label>
                                    <Input
                                        onChange={(e) => setPricePerM(Number(e.target.value))}
                                        type="number"
                                        name='pricePerMonth'
                                        value={pricePerM}
                                        className="border-0 shadow text-sm focus:border-2 focus:border-secondary-800"
                                        min={0}
                                        required
                                    />
                                    {state?.fieldErrors?.pricePerMonth && (
                                        <p className="text-xs mt-2 md:max-w-[250px] font-semibold text-red-400">{state?.fieldErrors.pricePerMonth}</p>
                                    )}
                                </div>
                                <div>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>Other Fees</label>
                                    <Input
                                        onChange={(e) => setOtherFees(Number(e.target.value))}
                                        type="number"
                                        name='otherFees'
                                        value={otherFees}
                                        className="border-0 shadow text-sm focus:border-2 focus:border-secondary-800"
                                        min={0}
                                        required
                                    />
                                    {state?.fieldErrors?.otherFees && (
                                        <p className="text-xs mt-2 md:max-w-[250px] font-semibold text-red-400">{state?.fieldErrors.otherFees}</p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                <div>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>Total Amount</label>
                                    <Input
                                        type="text"
                                        name='totalFee'
                                        className="border-0 shadow text-sm focus:border-2 focus:border-secondary-800"
                                        min={0}
                                        value={totalFees}
                                        readOnly
                                        required
                                    />
                                </div>
                                <div>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>Application Fee</label>
                                    <Input
                                        type="number"
                                        name='applicationFee'
                                        className="border-0 shadow text-sm focus:border-2 focus:border-secondary-800"
                                        defaultValue={50}
                                        readOnly
                                        min={0}
                                        required
                                    />
                                    {state?.fieldErrors?.applicationFee && (
                                        <p className="text-xs mt-2 md:max-w-[250px] font-semibold text-red-400">{state?.fieldErrors.applicationFee}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <hr className="my-6 border-gray-200" />

                        {/* Location */}
                        <div className="space-y-6">
                            <h2 className="text-lg font-semibold mb-4">Location</h2>
                            <div>
                                <label className='text-sm font-semibold mb-2 block text-primary-600'>Address</label>
                                <Input
                                    type="text"
                                    name='address'
                                    defaultValue={property?.location?.address ?? property?.address ?? ""}
                                    className="border-0 shadow text-sm focus:border-2 focus:border-secondary-800"
                                    required
                                />
                                {state?.fieldErrors?.address && (
                                    <p className="text-xs mt-2 md:max-w-[250px] font-semibold text-red-400">{state?.fieldErrors.address}</p>
                                )}
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
                                <div>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>State</label>
                                    <Input
                                        type="text"
                                        name='state'
                                        defaultValue={property?.location?.state ?? property?.state ?? ""}
                                        className="border-0 shadow text-sm focus:border-2 focus:border-secondary-800"
                                        required
                                    />
                                    {state?.fieldErrors?.state && (
                                        <p className="text-xs mt-2 md:max-w-[250px] font-semibold text-red-400">{state?.fieldErrors.state}</p>
                                    )}
                                </div>
                                <div>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>City</label>
                                    <Input
                                        type="text"
                                        name='city'
                                        defaultValue={property?.location?.city ?? property?.city ?? ""}
                                        className="border-0 shadow text-sm focus:border-2 focus:border-secondary-800"
                                        required
                                    />
                                    {state?.fieldErrors?.city && (
                                        <p className="text-xs mt-2 md:max-w-[250px] font-semibold text-red-400">{state?.fieldErrors.city}</p>
                                    )}
                                </div>
                                <div>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>Postal Code</label>
                                    <Input
                                        type="text"
                                        name='postalCode'
                                        defaultValue={property?.location?.postalCode ?? property?.postalCode ?? ""}
                                        className="border-0 shadow text-sm focus:border-2 focus:border-secondary-800"
                                        required
                                    />
                                    {state?.fieldErrors?.postalCode && (
                                        <p className="text-xs mt-2 md:max-w-[250px] font-semibold text-red-400">{state?.fieldErrors.postalCode}</p>
                                    )}
                                </div>
                                <div>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>Country</label>
                                    <Input
                                        type="text"
                                        name='country'
                                        defaultValue={property?.location?.country ?? property?.country ?? ""}
                                        className="border-0 shadow text-sm focus:border-2 focus:border-secondary-800"
                                        required
                                    />
                                    {state?.fieldErrors?.country && (
                                        <p className="text-xs mt-2 md:max-w-[250px] font-semibold text-red-400">{state?.fieldErrors.country}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <hr className="my-6 border-gray-200" />

                        {/* Active status */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                            <div>
                                <label className='text-sm font-semibold mb-2 text-primary-600 flex gap-2 items-center'>
                                    Active <InfoBox title="Active status" paragraph1="Leave this on if you want your property to go live immediately" />
                                </label>
                                <Switch
                                    checked={active}
                                    onCheckedChange={() => setActive(!active)}
                                    className="cursor-pointer bg-primary-300 data-[state=unchecked]:bg-primary-300 data-[state=checked]:bg-secondary-800"
                                />
                                <input type="hidden" name='activeStatus' defaultValue={active} />
                            </div>
                        </div>

                        <Button
                            type="submit"
                            className="bg-secondary-800 text-white w-full mt-5 cursor-pointer"
                        >
                            {isPending ? <Loader2 className="animate-spin" /> : "Update Property"}
                        </Button>
                    </form>
                </div>
            </div>

            {/* Media slideshow modal */}
            <Dialog open={mediaDialogOpen} onOpenChange={setMediaDialogOpen}>
                <DialogContent className="sm:max-w-[600px] p-0 bg-primary-900 border border-primary-700">
                    <div className="relative h-[500px] w-full bg-black rounded-lg overflow-hidden">
                        {existingMedia[selectedMediaIndex] && (
                            <>
                                {existingMedia[selectedMediaIndex].mediaType === "image" && (
                                    <Image
                                        src={
                                            resolveMediaUrl(
                                                existingMedia[selectedMediaIndex].key
                                            ) || "/placeholder.jpg"
                                        }
                                        alt="Property media"
                                        fill
                                        className="object-cover"
                                        priority
                                    />
                                )}
                                {existingMedia[selectedMediaIndex].mediaType === "video" && (
                                    <video
                                        src={
                                            resolveMediaUrl(
                                                existingMedia[selectedMediaIndex].key
                                            ) || ""
                                        }
                                        autoPlay
                                        controls
                                        loop
                                        className="object-cover w-full h-full"
                                        playsInline
                                    />
                                )}
                            </>
                        )}
                        <button
                            onClick={() => {
                                setMediaDialogOpen(false);
                                setSelectedMediaIndex(0);
                            }}
                            className="absolute top-4 right-4 bg-black/60 text-white rounded-full p-2 hover:bg-black/80 transition-colors z-10"
                            aria-label="Close"
                        >
                            <X size={20} />
                        </button>
                        {existingMedia.length > 1 && (
                            <>
                                <button
                                    onClick={() => {
                                        setSelectedMediaIndex((prev) =>
                                            prev === 0
                                                ? existingMedia.length - 1
                                                : prev - 1
                                        );
                                    }}
                                    className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/60 text-white rounded-full p-2 hover:bg-black/80 transition-colors z-10"
                                    aria-label="Previous media"
                                >
                                    <ChevronLeft size={20} />
                                </button>
                                <button
                                    onClick={() => {
                                        setSelectedMediaIndex((prev) =>
                                            prev === existingMedia.length - 1
                                                ? 0
                                                : prev + 1
                                        );
                                    }}
                                    className="absolute right-20 top-1/2 transform -translate-y-1/2 bg-black/60 text-white rounded-full p-2 hover:bg-black/80 transition-colors z-10"
                                    aria-label="Next media"
                                >
                                    <ChevronRight size={20} />
                                </button>
                            </>
                        )}
                        <div className="absolute bottom-4 left-4 bg-black/60 text-white text-xs rounded-full px-2 py-1 z-10">
                            {selectedMediaIndex + 1} / {existingMedia.length}
                        </div>
                    </div>
                    <DialogDescription className="text-primary-200 text-center mt-2">
                        Click a media item to view. Use arrows to navigate.
                    </DialogDescription>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default EditPropertyForm;

