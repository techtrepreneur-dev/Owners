import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AmenityEnum, AmenityIcons, HighlightEnum, HighlightIcons } from "@/lib/constants";
import { formatEnumString } from "@/lib/utils";
import { Car, HelpCircle, PawPrint } from "lucide-react";
import Image from "next/image";
import React from "react";

import type { propertyResponseType } from "@/utils/types";

type PropertyDetailsProps = { property: propertyResponseType };

const PropertyDetails = ({ property }: PropertyDetailsProps) => {

    const yearly = property.pricePerMonth * 12

    return (
        <div className="mb-6">
            {/* Amenities */}
            <div>
                <h2 className="text-lg font-semibold my-3">Property Amenities</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                    {property?.amenities.map((amenity) => {
                        const Icon = AmenityIcons[amenity as AmenityEnum] || HelpCircle;
                        return (
                            <div
                                key={amenity}
                                className="flex flex-col items-center border border-primary-500 shadow-md rounded-xl py-2 px-2"
                            >
                                <Icon className="w-4 h-4 mb-2 text-primary-700" />
                                <span className="text-xs text-center text-primary-500">
                                    {formatEnumString(amenity)}
                                </span>
                            </div>
                        );
                    })}
                    {property.amenities.length <= 0 && "None!"}

                </div>
            </div>

            {/* Highlights */}
            <div className="mt-12 mb-16">
                <h3 className="text-lg font-semibold text-primary-800 dark:text-primary-100">
                    Highlights
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 mt-4 w-full">
                    {property.highlights.map((highlight) => {
                        const Icon =
                            HighlightIcons[highlight as HighlightEnum] || HelpCircle;
                        return (
                            <div
                                key={highlight}
                                className="flex flex-col items-center border border-primary-500 shadow-md rounded-xl py-2 px-2"
                            >
                                <Icon className="w-4 h-4 mb-2 text-primary-700" />
                                <span className="text-xs text-center text-primary-500">
                                    {formatEnumString(highlight)}
                                </span>
                            </div>
                        );
                    })}
                    {property.highlights.length <= 0 && "None!"}
                </div>
            </div>

            {/* Tabs Section */}
            <div>
                <h3 className="text-xl font-semibold text-primary-800 dark:text-primary-100 mb-5">
                    Fees and Policies
                </h3>
                <p className="text-sm text-primary-600 dark:text-primary-300 mt-2">
                    The fees below are based on community-supplied data and may exclude
                    additional fees and utilities.
                </p>
                <Tabs defaultValue="required-fees" className="mt-8">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="required-fees">Required Fees  <Image src="/naira-gray.png" alt="" width={1000} height={1000} className="w-4" /> </TabsTrigger>
                        <TabsTrigger value="pets">Pets <PawPrint /> </TabsTrigger>
                        <TabsTrigger value="parking">Parking <Car /></TabsTrigger>
                    </TabsList>
                    <TabsContent value="required-fees" className="w-full  md:w-3/6">
                        <p className="font-semibold mt-5 mb-2">Move in fees</p>
                        <hr className="text-gray-300" />
                        <div className="flex justify-between py-2 bg-secondary-50">
                            <span className="text-primary-700 text-sm font-medium">
                                Application Fee
                            </span>
                            <span className="text-primary-700 font-bold text-sm flex  items-center">
                                <Image src="/naira-gray.png" alt="" width={1000} height={1000} className="w-4" /> {property.applicationFee}
                            </span>
                        </div>
                        <hr className="text-gray-300" />
                        <div className="flex justify-between py-2 bg-secondary-50">
                            <span className="text-primary-700 text-sm font-medium">
                                Monthly
                            </span>
                            <span className="text-primary-700 font-bold text-sm flex  items-center">
                                <Image src="/naira-gray.png" alt="" width={1000} height={1000} className="w-4" />
                                {property.pricePerMonth.toLocaleString()}
                            </span>
                        </div>
                        <hr className="text-gray-300" />
                        <div className="flex justify-between py-2 bg-secondary-50">
                            <span className="text-primary-700 text-sm font-medium">
                                Yearly
                            </span>
                            <span className="text-primary-700 font-bold text-sm flex  items-center">
                                <Image src="/naira-gray.png" alt="" width={1000} height={1000} className="w-4" />
                                {yearly.toLocaleString()}
                            </span>
                        </div>
                        <hr className="text-gray-300" />
                        <div className="flex justify-between py-2 bg-secondary-50">
                            <span className="text-primary-700 text-sm font-medium">
                                Other Fees
                            </span>
                            <span className="text-primary-700 font-bold text-sm flex  items-center">
                                <Image src="/naira-gray.png" alt="" width={1000} height={1000} className="w-4" />
                                {property.otherFees.toLocaleString()}
                            </span>
                        </div>
                        <hr className="text-gray-300" />
                        <div className="flex justify-between py-2 bg-secondary-50">
                            <span className="text-primary-700 text-sm font-bold">
                                Total Fees
                            </span>
                            <span className="text-primary-700 font-bold text-sm flex  items-center">
                                <Image src="/naira-gray.png" alt="" width={1000} height={1000} className="w-4" />
                                {property.totalFee.toLocaleString()}
                            </span>
                        </div>
                    </TabsContent>
                    <TabsContent value="pets">
                        <p className="font-semibold mt-5 mb-2">
                            Pets  {property.isPetsAllowed ? "allowed" : "not allowed"}
                        </p>
                    </TabsContent>
                    <TabsContent value="parking">
                        <p className="font-semibold mt-5 mb-2">
                            Parking {" "}
                            {property?.isParkingIncluded ? "included" : "not included"}
                        </p>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
};

export default PropertyDetails;