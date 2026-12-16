"use client";

import Header from "@/components/Header";
import { AmenityEnum, HighlightEnum } from "@/lib/constants";
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox"
import { BotIcon, Loader2, X } from "lucide-react";
import toast from "react-hot-toast";

import { FilePond, registerPlugin } from "react-filepond";

// Import FilePond styles
import "filepond/dist/filepond.min.css";
import "filepond-plugin-image-preview/dist/filepond-plugin-image-preview.css";

// Import the Image Preview plugin
import FilePondPluginImagePreview from "filepond-plugin-image-preview";

// Register the plugin globally
registerPlugin(FilePondPluginImagePreview);

import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
} from "@/components/ui/drawer";
import { Label } from "@/components/ui/label";
import InfoBox from "@/components/InfoBox";
import { useRouter } from "next/navigation";
import { uploadMediaToR2 } from "@/lib/utils";
import CustomLoader from "@/components/CustomLoader";
import useAiSuggestion from "@/hooks/properties/useAiSuggestion";
import useCreateProperty from "@/hooks/properties/useCreateProperty";
import { mediaService } from "@/services/media";
import { paymentService } from "@/services/payments";
import { getErrorMessage } from "@/utils/error-handler";
import { readPropertyForm, type PropertyFieldErrors } from "@/validations/property-validation";


export type UploadedMediaItem = {
    key: string;
    mediaType: "image" | "video";
};

const NewProperty = () => {

    const router = useRouter()

    const [name, setName] = useState("")
    const [description, setDescriptions] = useState("")
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [aiResult, setAiResult] = useState({ name: "", description: "" });
    const { mutate: getAiSuggestion, isPending: aiLoading } = useAiSuggestion()
    const { mutateAsync: createProperty } = useCreateProperty()

    const [tempFileStorage, setTempFileStorage] = useState<File[]>([]);

    const [pricePerM, setPricePerM] = useState(0)
    const [otherFees, setOtherFees] = useState(0)
    const [totalFees, setTotalFees] = useState(0)

    const [pets, setPets] = useState(false)
    const [parking, setParking] = useState(false)
    const [active, setActive] = useState(true)

    const [fieldErrors, setFieldErrors] = useState<PropertyFieldErrors>({})
    const [isPending, setIsPending] = useState(false)

    // 1. check the form  2. upload the media to R2  3. save the property (pending)
    // 4. Paystack checkout for the listing fee (it comes back to /payment/verify/property)
    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const parsed = readPropertyForm(new FormData(event.currentTarget), {
            isPetsAllowed: pets,
            isParkingIncluded: parking,
            activeStatus: active,
        })
        if (!parsed.success) {
            setFieldErrors(parsed.error.flatten().fieldErrors as PropertyFieldErrors)
            toast.error("Check the form for errors")
            return
        }
        setFieldErrors({})
        setIsPending(true)

        const media = await uploadMediaToR2(tempFileStorage)
        if (!media.success || !media.data) {
            setIsPending(false)
            setFieldErrors({ photoUrls: [media.error ?? "Upload failed"] })
            toast.error(media.error ?? "Upload failed", { duration: 8000 })
            return
        }

        let propertyId: number
        try {
            const saved = await createProperty({ ...parsed.data, mediaUrls: media.data })
            propertyId = saved.data.id
        } catch {
            // the property wasn't saved, so the uploaded files aren't used anywhere
            await mediaService.deleteMedia(media.data.map((item) => item.key)).catch(() => undefined)
            setIsPending(false)
            return
        }

        try {
            toast.success("Property saved as pending. Proceed to payment");
            const payment = await paymentService.createPayment({ type: "property", propertyId })
            window.location.assign(payment.data.authorization_url)
        } catch (error) {
            // saved but not paid: "Retry Payment" on the property card starts it again
            toast.error(`${getErrorMessage(error)}. Use "Retry Payment" on the property.`, { duration: 8000 })
            router.push("/managers/properties")
        }
    }

    useEffect(() => {
        const result = (pricePerM * 12) + otherFees
        setTotalFees(result)
    }, [pricePerM, otherFees])


    // Generate content or Desciption and better Title base on image
    const AiGenerateSuggestions = (selectedMedia: File[]) => {
        const fileList = selectedMedia;
        if (fileList.length === 0) return
        // setTempFileStorage(selectedMedia)
        const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
        const MAX_VIDEO_SIZE = 200 * 1024 * 1024;

        // Define strictly allowed MIME types
        const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/jpg"];
        const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/webm", "video/mkv",];

        const validFiles: File[] = [];
        const errorMessages: string[] = [];

        fileList.forEach((file) => {
            const isImage = file.type.startsWith("image/");
            const isVideo = file.type.startsWith("video/");

            // 1. Validate Images
            if (isImage) {
                if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
                    toast.error(`"${file.name}" is an invalid format. Only PNG, JPG, and JPEG are allowed to generate AI suggestion.`, { duration: 8000 });
                    errorMessages.push(`"${file.name}" is an invalid format. Only PNG, JPG, and JPEG are allowed.`);
                    return;
                }
                if (file.size > MAX_IMAGE_SIZE) {
                    toast.error(`"${file.name}" is too large. Images must be under 10MB to generate AI suggestion.`, { duration: 8000 });
                    errorMessages.push(`"${file.name}" is too large. Images must be under 10MB.`);
                    return
                }
                validFiles.push(file);
            }

            // // 2. Validate Videos
            else if (isVideo) {
                if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
                    toast.error(`"${file.name}" is an invalid format. Only MP4 videos are allowed. Submitting this file will cause upload failure`, { duration: 8000 });
                    errorMessages.push(`"${file.name}" is an invalid format. Only MP4 videos are allowed. Submitting this file will cause upload failure`);
                    return
                }
                if (file.size > MAX_VIDEO_SIZE) {
                    toast.error(`"${file.name}" is too large. Videos must be under 200MB. Submitting this file will cause upload failure`, { duration: 8000 });
                    errorMessages.push(`"${file.name}" is too large. Videos must be under 200MB.Submitting this file will cause upload failure`);
                    return
                }
                return
            }

            // 3. Handle entirely unsupported files
            else {
                toast.error(`"${file.name}" is an unsupported file type.`, { duration: 8000 });
                return
            }
        });

        const selectedImagesOnly = fileList.filter((file) =>
            file.type.startsWith("image/") && ALLOWED_IMAGE_TYPES.includes(file.type)
        );


        if (errorMessages.length === 0) {
            if (selectedImagesOnly.length === 0) return
            getAiSuggestion({ name, images: selectedImagesOnly }, {
                onSuccess: (result) => {
                    if (result.success) {
                        setAiResult(result.data)
                        setIsDrawerOpen(true)
                    } else {
                        toast.error("Unable to generate Ai suggestion, keep trying")
                    }
                },
            })
        }

    }


    if (isPending) {
        return (
            <CustomLoader>
                <div className="w-full sand-700 text-center">Uploading property...</div>
                <div className="text-[11px] sand-500 text-center">This might take a minute or two depending on media size</div>
                <div className="text-[11px] sand-500 text-center"> Do not close this page</div>
            </CustomLoader>
        )
    }

    return (
        <div className="dashboard-container">
            <Header
                title="Add New Property"
                subtitle="Create a new property listing with detailed information"
            />
            <div className="bg-white rounded-xl py-6 px-3 md:px-6">
                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="px-1 space-y-10"
                >
                    {/* Basic Information */}
                    <div>
                        <h2 className="text-lg font-semibold mb-4">Basic Information</h2>
                        <div className="space-y-4">

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>Property Type</label>
                                    <select className='m-0 h-11 w-full rounded-xl border border-input bg-white px-3 text-sm text-primary-700' name='propertyType' required>
                                        <option value="room">Single Room</option>
                                        <option value="two rooms">Two Rooms</option>
                                        <option value="self contain">Self Contain</option>
                                        <option value="flat">Flat</option>
                                        <option value="boys squaters">Boys Squaters</option>
                                    </select>
                                </div>

                                <div>
                                    <label className='text-sm font-semibold mb-2 block text-primary-600'>Property name</label>
                                    <Input onChange={(e) => setName(e.target.value)} name='name' placeholder="e.g Main checking" value={name} className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40" />
                                    {fieldErrors.name && <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.name}</p>}
                                </div>
                            </div>

                            {/* Photos */}
                            <div>
                                <div className='text-sm font-semibold mb-2 text-primary-600 flex justify-between'><span>Property Photos</span> {aiResult.name !== "" && <div onClick={() => setIsDrawerOpen(true)} className="bg-blue-400 p-1 rounded cursor-pointer"><BotIcon size={15} className="text-white" /></div>} </div>
                                <FilePond
                                    onupdatefiles={(fileItems) => {
                                        // 1. Extract valid browser File objects safely
                                        const rawFiles = fileItems
                                            .map((item) => item.file)
                                            .filter((file): file is File => file instanceof File);

                                        // 2. Pass the fresh batch array directly to your async function
                                        setTempFileStorage(rawFiles)
                                        AiGenerateSuggestions(rawFiles);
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
                                {fieldErrors.photoUrls && <p className='text-primary-700 mt-1 text-sm flex gap-1 items-center'>{fieldErrors.photoUrls}</p>}
                            </div>


                            <div className="mb-2">
                                <label className='text-sm font-semibold mb-2 block text-primary-600'>Description</label>
                                <Textarea onChange={(e) => setDescriptions(e.target.value)} name="description" value={description} className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40" placeholder="e.g A nice flat..." />
                                {fieldErrors.description && <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.description}</p>}
                            </div>
                        </div>
                    </div>

                    <hr className="my-6 border-gray-200" />


                    {/* Property Details */}
                    <div className="space-y-6">
                        <h2 className="text-lg font-semibold mb-4">Property Details <span className="text-xs">(Optional)</span></h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className='text-sm font-semibold mb-2 block text-primary-600'>Number of Beds</label>
                                <Input type="number" name='beds' className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40" min={0} max={10} />
                                {fieldErrors.beds && <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.beds}</p>}
                            </div>
                            <div>
                                <label className='text-sm font-semibold mb-2 block text-primary-600'>Number of Baths</label>
                                <Input type="number" name='baths' className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40" min={0} max={10} />
                                {fieldErrors.baths && <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.baths}</p>}
                            </div>
                            <div>
                                <label className='text-sm font-semibold mb-2 block text-primary-600'>Square Feet</label>
                                <Input type="number" name='squareFeet' className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40" min={0} />
                                {fieldErrors.squareFeet && <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.squareFeet}</p>}
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                            <div>
                                <label className='text-sm font-semibold mb-2 block text-primary-600'>Pets Allowed</label>
                                <Switch
                                    checked={pets}
                                    onCheckedChange={() => setPets(!pets)}
                                    className="cursor-pointer bg-primary-300 data-[state=unchecked]:bg-primary-300 data-[state=checked]:bg-secondary-800" />
                            </div>

                            <div>
                                <label className='text-sm font-semibold mb-2 block text-primary-600'>Parking Included</label>
                                <Switch
                                    checked={parking}
                                    onCheckedChange={() => setParking(!parking)}
                                    className="cursor-pointer data-[state=unchecked]:bg-primary-300 data-[state=checked]:bg-secondary-800" />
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
                                    {Object.values(AmenityEnum).map((item) => {
                                        return (
                                            <div key={item} className="flex items-center space-x-3">
                                                <Checkbox
                                                    id={item}
                                                    name="amenities"
                                                    value={item}

                                                    className="data-[state=checked]:bg-secondary-800 data-[state=checked]:text-primary-800"
                                                />
                                                <Label htmlFor={item}
                                                    className="text-sm font-normal normal-case cursor-pointer select-none">
                                                    {item}
                                                </Label>
                                            </div>
                                        )
                                    })}
                                </div>
                                {fieldErrors.amenities && <p className='text-primary-700 mt-1 text-sm flex gap-1 items-center'>{fieldErrors.amenities}</p>}
                            </div>

                            <div className='mb-4'>
                                <label className='text-sm font-semibold mb-2 block text-primary-600'>Highlights</label>
                                <div className='flex flex-wrap gap-2 md:grid md:grid-cols-4 m-0 gap-y-3 rounded-xl border p-4 text-primary-700'>
                                    {Object.values(HighlightEnum).map((item) => {
                                        return (
                                            <div key={item} className="flex items-center space-x-2">
                                                <Checkbox
                                                    id={item}
                                                    name="highlights"
                                                    value={item}
                                                    className="data-[state=checked]:bg-secondary-800 data-[state=checked]:text-primary-800"
                                                />
                                                <Label htmlFor={item}
                                                    className="text-sm font-normal normal-case cursor-pointer select-none">
                                                    {item}
                                                </Label>
                                            </div>
                                        )
                                    })}
                                </div>
                                {fieldErrors.highlights && <p className='text-primary-700 mt-1 text-sm flex gap-1 items-center'>{fieldErrors.highlights}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Fees */}
                    <div className="space-y-6">
                        <h2 className="text-lg font-semibold mb-4">Fees</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div>
                                <label className='text-sm font-semibold mb-2 block text-primary-600'>Price per Month</label>
                                <Input onChange={(e) => setPricePerM(Number(e.target.value))} type="number" name='pricePerMonth' className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40" min={0} required />
                                {fieldErrors.pricePerMonth && <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.pricePerMonth}</p>}
                            </div>

                            <div>
                                <label className='text-sm font-semibold mb-2 block text-primary-600'>Other Fees</label>
                                <Input onChange={(e) => setOtherFees(Number(e.target.value))} type="number" name='otherFees' className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40" min={0} required />
                                {fieldErrors.otherFees && <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.otherFees}</p>}
                            </div>
                        </div>


                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div>
                                <label className='text-sm font-semibold mb-2 block text-primary-600'>Total Amount</label>
                                <Input type="text" name='totalFee' className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40" min={0} value={totalFees} readOnly required />
                            </div>
                            <div>
                                <label className='text-sm font-semibold mb-2 block text-primary-600'>Application Fee</label>
                                <Input type="number" name='applicationFee' className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40" defaultValue={50} readOnly min={0} required />
                                {fieldErrors.applicationFee && <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.applicationFee}</p>}
                            </div>
                        </div>
                    </div>

                    <hr className="my-6 border-gray-200" />


                    {/* Locatioon Information */}
                    <div className="space-y-6">
                        <h2 className="text-lg font-semibold mb-4">
                            Location
                        </h2>

                        <div>
                            <label className='text-sm font-semibold mb-2 block text-primary-600'>Address</label>
                            <Input type="text" name='address' className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40" required />
                            {fieldErrors.address && <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.address}</p>}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
                            <div>
                                <label className='text-sm font-semibold mb-2 block text-primary-600'>State</label>
                                <Input type="text" name='state' className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40" required />
                                {fieldErrors.state && <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.state}</p>}
                            </div>
                            <div>
                                <label className='text-sm font-semibold mb-2 block text-primary-600'>City</label>
                                <Input type="text" name='city' className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40" required />
                                {fieldErrors.city && <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.city}</p>}
                            </div>
                            <div>
                                <label className='text-sm font-semibold mb-2 block text-primary-600'>Postal Code</label>
                                <Input type="text" name='postalCode' className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40" required />
                                {fieldErrors.postalCode && <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.postalCode}</p>}
                            </div>
                            <div>
                                <label className='text-sm font-semibold mb-2 block text-primary-600'>Country</label>
                                <Input type="text" name='country' className="h-11 rounded-xl bg-white text-sm focus:border-primary-700 focus-visible:ring-secondary-800/40" required />
                                {fieldErrors.country && <p className="text-xs mt-2 md:max-w-62.5 font-semibold text-red-400">{fieldErrors.country}</p>}
                            </div>
                        </div>
                    </div>

                    <hr className="my-6 border-gray-200" />

                    {/* Active status */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                        <div>
                            <label className='text-sm font-semibold mb-2  text-primary-600 flex gap-2 items-center'>Active <InfoBox title="Active status" paragraph1="Leave this on if you want your property to go live immediately" /></label>
                            <Switch
                                checked={active}
                                onCheckedChange={() => setActive(!active)}
                                className="cursor-pointer bg-primary-300 data-[state=unchecked]:bg-primary-300 data-[state=checked]:bg-secondary-800" />
                        </div>
                    </div>

                    <Button
                        type="submit"
                        disabled={isPending}
                        className="mt-5 h-12 w-full rounded-xl bg-secondary-800 text-base font-bold text-primary-800 hover:bg-secondary-600">
                        {isPending ? <Loader2 className="animate-spin" /> : "Create Property"}
                    </Button>
                </form>
            </div>

            {/* Ai Name and Description suggestion drawer*/}
            <Drawer direction="right" open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
                <DrawerContent>
                    <div className="h-screen mx-auto flex flex-col justify-between w-full max-w-2xl overflow-y-auto">
                        <DrawerHeader className="py-3 px-5 bg-primary-700">
                            <DrawerTitle className="text-primary-100 flex gap-1 items-center"><BotIcon className="size-5" /> <span>Ha<span className="text-secondary-700">li</span></span>  </DrawerTitle>
                            <DrawerDescription className="text-xs text-primary-400">
                                Custom bot from Owners providing basic assistance
                            </DrawerDescription>
                        </DrawerHeader>

                        {aiLoading ? <><div className="sand-500 px-5 transform animate-bounce">Think<span className="text-secondary-700">ing...</span></div></> :
                            (
                                <div className="mt-4 px-5 sand-500 text-sm">
                                    <div>Hey th<span className="text-secondary-800">ere!</span></div>
                                    <div>Base on the images you&apos;ve selected, I have suggested a name and description for your post.
                                        <br />Click the apply button  to accept suggstions.
                                    </div>
                                    <div className="mt-5">
                                        <div>
                                            <div className="px-3 py-2 rounded bg-primary-100">
                                                <span className="text-xs font-semibold text-primary-600">Property Name</span>
                                                <div>{aiResult.name}</div>
                                            </div>
                                            <button onClick={() => {
                                                setName(aiResult.name)
                                                toast.success("Name Applied")
                                            }}
                                                className="bg-blue-400 hover:bg-blue-500 transition-all duration-300 cursor-pointer px-3 py-1 text-xs rounded text-white mt-1.5">Apply</button>
                                        </div>

                                        <div className="mt-4">
                                            <div className="px-3 py-2 rounded bg-primary-100">
                                                <span className="text-xs font-semibold text-primary-600">Property Description</span>
                                                <div className="h-37.5 no-scrollbar overflow-y-auto mt-1">{aiResult.description}</div>
                                            </div>
                                            <button onClick={() => {
                                                setDescriptions(aiResult.description)
                                                toast.success("Description Applied")
                                            }}
                                                className="bg-blue-400 hover:bg-blue-500 transition-all duration-300 cursor-pointer px-3 py-1 text-xs rounded text-white mt-1.5 ">Apply</button>
                                        </div>
                                    </div>
                                </div>
                            )}

                        <DrawerFooter className="bg-primary-700 mt-4 px-5 py-2">
                            <div className="flex gap-5 justify-end text-sm">
                                <button disabled={aiLoading} onClick={() => AiGenerateSuggestions(tempFileStorage)} className="bg-blue-500 hover:bg-blue-600 transition-all duration-300 cursor-pointer px-3 flex gap-1 items-center py-1 rounded text-white mt-1.5"> {aiLoading ? <Loader2 className="transform animate-spin" /> : <>Retry <BotIcon size={17} /></>}</button>
                                <DrawerClose asChild className="cursor-pointer ">
                                    <button className="text-primary-100 flex border gap-1 px-3 py-1 rounded mt-1.5 items-center justify-center">Close <X size={16} /></button>
                                </DrawerClose>
                            </div>
                        </DrawerFooter>
                    </div>
                </DrawerContent>
            </Drawer>
        </div>
    );
};

export default NewProperty;