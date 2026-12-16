"use client";

import { AmenityEnum, HighlightEnum } from "@/lib/constants";
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import toast from "react-hot-toast";
import { Loader2, X, ChevronLeft, ChevronRight } from "lucide-react";
import { FilePond, registerPlugin } from "react-filepond";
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
} from "@/components/ui/dialog";
import Image from "next/image";
import useUpdateProperty from "@/hooks/properties/useUpdateProperty";
import useUpdatePropertyMedia from "@/hooks/properties/useUpdatePropertyMedia";
import { mediaService } from "@/services/media";
import { parseMedia } from "@/utils/helpers/media";
import type { mediaItemType, propertyResponseType } from "@/utils/types";
import { readPropertyForm, type PropertyFieldErrors } from "@/validations/property-validation";

// Register the Image Preview plugin globally
registerPlugin(FilePondPluginImagePreview);

interface EditPropertyFormProps {
    property: propertyResponseType;
}

const EditPropertyForm = ({ property }: EditPropertyFormProps) => {
    const [name, setName] = useState(property?.name ?? "");
    const [description, setDescriptions] = useState(property?.description ?? "");
    const [pricePerM, setPricePerM] = useState(Number(property?.pricePerMonth) || 0);
    const [otherFees, setOtherFees] = useState(Number(property?.otherFees) || 0);
    const [totalFees, setTotalFees] = useState(0);
    const [pets, setPets] = useState(Boolean(property?.isPetsAllowed));
    const [parking, setParking] = useState(Boolean(property?.isParkingIncluded));
    const [active, setActive] = useState(Boolean(property?.activeStatus));
    const [tempFileStorage, setTempFileStorage] = useState<File[]>([]);

    // Existing media already stored for this property
    const [existingMedia, setExistingMedia] = useState<mediaItemType[]>(parseMedia(property?.mediaUrls));

    // Media slideshow dialog state
    const [mediaDialogOpen, setMediaDialogOpen] = useState(false);
    const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);

    // Removing a saved photo/video saves the shorter list right away (the API deletes the file)
    const { mutate: updatePropertyMedia, isPending: isDeleteMediaPending } = useUpdatePropertyMedia();
    const { mutateAsync: updateProperty } = useUpdateProperty();

    const [fieldErrors, setFieldErrors] = useState<PropertyFieldErrors>({});
    const [isPending, setIsPending] = useState(false);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const parsed = readPropertyForm(new FormData(event.currentTarget), {
            isPetsAllowed: pets,
            isParkingIncluded: parking,
            activeStatus: active,
        });
        if (!parsed.success) {
            setFieldErrors(parsed.error.flatten().fieldErrors as PropertyFieldErrors);
            toast.error("Check the form for errors");
            return;
        }
        setFieldErrors({});
        setIsPending(true);

        // Upload any newly added media to R2
        const media = await uploadMediaToR2(tempFileStorage, existingMedia);
        if (!media.success) {
            setIsPending(false);
            setFieldErrors({ photoUrls: [media.error ?? "Upload failed"] });
            toast.error(media.error ?? "Upload failed", { duration: 8000 });
            return;
        }

        // Keep existing media and append any newly uploaded media
        const newMedia = media.data ?? [];
        try {
            await updateProperty({ id: property.id, ...parsed.data, mediaUrls: [...existingMedia, ...newMedia] });
        } catch {
            // not saved: the new uploads aren't used anywhere
            if (newMedia.length) await mediaService.deleteMedia(newMedia.map((item) => item.key)).catch(() => undefined);
            setIsPending(false);
        }
    };

    useEffect(() => {
        const result = pricePerM * 12 + otherFees;
        setTotalFees(result);
    }, [pricePerM, otherFees]);

    const handleDeleteMedia = (key: string) => {
        const remaining = existingMedia.filter((item) => item.key !== key);
        updatePropertyMedia(
            { id: property.id, media: remaining },
            { onSuccess: (data) => { if (data.success) setExistingMedia(remaining); } }
        );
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
                    <form onSubmit={handleSubmit} noValidate className="px-1 space-y-10">
                        {/* Basic Information */}
                        <div>
                            <h2 className="text-lg font-semibold mb-4">Basic Information</h2>
                            <div className="space-y-4">

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className='text-sm font-semibold mb-2 block text-primary-600'>Property Type</label>
                                        <select
                                            className='m-0 h-11 w-full rounded-xl border border-input bg-white px-3 text-sm text-primary-700'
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
                                        {fieldErrors.propertyType && (
                                            <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.propertyType}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className='text-sm font-semibold mb-2 block text-primary-600'>Property name</label>
                                        <Input
                                            onChange={(e) => setName(e.target.value)}
                                            name='name'
                                            placeholder="e.g Main checking"
                                            value={name}
                                            className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40"
                                        />
                                        {fieldErrors.name && (
                                            <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.name}</p>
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
                                            {existingMedia.map((item, idx: number) => {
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
                                                                    className="w-full h-full object-cover"
                                                                    playsInline
                                                                    muted
                                                                />
                                                            ) : (
                                                                <Image
                                                                    src={url}
                                                                    alt="existing property photo"
                                                                    fill
                                                                    sizes="64px"
                                                                    className="object-cover"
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
                                    {fieldErrors.photoUrls && (
                                        <p className='text-primary-700 mt-1 text-sm flex gap-1 items-center'>{fieldErrors.photoUrls}</p>
                                    )}
                                </div>

                                <div className="mb-2">
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>Description</label>
                                    <Textarea
                                        onChange={(e) => setDescriptions(e.target.value)}
                                        name="description"
                                        value={description}
                                        className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40"
                                        placeholder="e.g A nice flat..."
                                    />
                                    {fieldErrors.description && (
                                        <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.description}</p>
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
                                        className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40"
                                        min={0}
                                        max={10}
                                    />
                                    {fieldErrors.beds && (
                                        <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.beds}</p>
                                    )}
                                </div>
                                <div>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>Number of Baths</label>
                                    <Input
                                        type="number"
                                        name='baths'
                                        defaultValue={property?.baths ?? undefined}
                                        className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40"
                                        min={0}
                                        max={10}
                                    />
                                    {fieldErrors.baths && (
                                        <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.baths}</p>
                                    )}
                                </div>
                                <div>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>Square Feet</label>
                                    <Input
                                        type="number"
                                        name='squareFeet'
                                        defaultValue={property?.squareFeet ?? undefined}
                                        className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40"
                                        min={0}
                                    />
                                    {fieldErrors.squareFeet && (
                                        <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.squareFeet}</p>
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
                                </div>
                                <div>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>Parking Included</label>
                                    <Switch
                                        checked={parking}
                                        onCheckedChange={() => setParking(!parking)}
                                        className="cursor-pointer data-[state=unchecked]:bg-primary-300 data-[state=checked]:bg-secondary-800"
                                    />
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
                                    <div className='flex flex-wrap gap-2 md:grid md:grid-cols-4 m-0 gap-y-3 rounded-xl border p-4 text-primary-700'>
                                        {Object.values(AmenityEnum).map((item) => (
                                            <div key={item} className="flex items-center space-x-3">
                                                <Checkbox
                                                    id={item}
                                                    name="amenities"
                                                    value={item}
                                                    defaultChecked={(property?.amenities ?? []).includes(item)}
                                                    className="data-[state=checked]:bg-secondary-800 data-[state=checked]:text-primary-800"
                                                />
                                                <Label htmlFor={item} className="text-sm font-normal normal-case cursor-pointer select-none">
                                                    {item}
                                                </Label>
                                            </div>
                                        ))}
                                    </div>
                                    {fieldErrors.amenities && (
                                        <p className='text-primary-700 mt-1 text-sm flex gap-1 items-center'>{fieldErrors.amenities}</p>
                                    )}
                                </div>
                                <div className='mb-4'>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>Highlights</label>
                                    <div className='flex flex-wrap gap-2 md:grid md:grid-cols-4 m-0 gap-y-3 rounded-xl border p-4 text-primary-700'>
                                        {Object.values(HighlightEnum).map((item) => (
                                            <div key={item} className="flex items-center space-x-2">
                                                <Checkbox
                                                    id={item}
                                                    name="highlights"
                                                    value={item}
                                                    defaultChecked={(property?.highlights ?? []).includes(item)}
                                                    className="data-[state=checked]:bg-secondary-800 data-[state=checked]:text-primary-800"
                                                />
                                                <Label htmlFor={item} className="text-sm font-normal normal-case cursor-pointer select-none">
                                                    {item}
                                                </Label>
                                            </div>
                                        ))}
                                    </div>
                                    {fieldErrors.highlights && (
                                        <p className='text-primary-700 mt-1 text-sm flex gap-1 items-center'>{fieldErrors.highlights}</p>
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
                                        className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40"
                                        min={0}
                                        required
                                    />
                                    {fieldErrors.pricePerMonth && (
                                        <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.pricePerMonth}</p>
                                    )}
                                </div>
                                <div>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>Other Fees</label>
                                    <Input
                                        onChange={(e) => setOtherFees(Number(e.target.value))}
                                        type="number"
                                        name='otherFees'
                                        value={otherFees}
                                        className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40"
                                        min={0}
                                        required
                                    />
                                    {fieldErrors.otherFees && (
                                        <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.otherFees}</p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                <div>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>Total Amount</label>
                                    <Input
                                        type="text"
                                        name='totalFee'
                                        className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40"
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
                                        className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40"
                                        defaultValue={50}
                                        readOnly
                                        min={0}
                                        required
                                    />
                                    {fieldErrors.applicationFee && (
                                        <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.applicationFee}</p>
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
                                    defaultValue={property?.location?.address ?? ""}
                                    className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40"
                                    required
                                />
                                {fieldErrors.address && (
                                    <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.address}</p>
                                )}
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
                                <div>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>State</label>
                                    <Input
                                        type="text"
                                        name='state'
                                        defaultValue={property?.location?.state ?? ""}
                                        className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40"
                                        required
                                    />
                                    {fieldErrors.state && (
                                        <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.state}</p>
                                    )}
                                </div>
                                <div>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>City</label>
                                    <Input
                                        type="text"
                                        name='city'
                                        defaultValue={property?.location?.city ?? ""}
                                        className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40"
                                        required
                                    />
                                    {fieldErrors.city && (
                                        <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.city}</p>
                                    )}
                                </div>
                                <div>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>Postal Code</label>
                                    <Input
                                        type="text"
                                        name='postalCode'
                                        defaultValue={property?.location?.postalCode ?? ""}
                                        className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40"
                                        required
                                    />
                                    {fieldErrors.postalCode && (
                                        <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.postalCode}</p>
                                    )}
                                </div>
                                <div>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>Country</label>
                                    <Input
                                        type="text"
                                        name='country'
                                        defaultValue={property?.location?.country ?? ""}
                                        className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40"
                                        required
                                    />
                                    {fieldErrors.country && (
                                        <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.country}</p>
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
                            </div>
                        </div>

                        <Button
                            type="submit"
                            className="mt-5 h-12 w-full rounded-xl bg-secondary-800 text-base font-bold text-primary-800 hover:bg-secondary-600"
                        >
                            {isPending ? <Loader2 className="animate-spin" /> : "Update Property"}
                        </Button>
                    </form>
                </div>
            </div>

            {/* Media slideshow modal */}
            <Dialog open={mediaDialogOpen} onOpenChange={setMediaDialogOpen}>
                <DialogContent className="sm:max-w-150 p-0 bg-primary-900 border border-primary-700">
                    <div className="relative h-125 w-full bg-black rounded-lg overflow-hidden">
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

