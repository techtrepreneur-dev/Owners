<<<<<<< HEAD
import { Bath, Bed, Heart, House, InfoIcon, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "@/components/ui/hover-card"

const CardCompact = ({
    property,
    isFavorite,
    onFavoriteToggle,
    showFavoriteButton = true,
    propertyLink,
}: CardProps) => {

    //   const [imgSrc, setImgSrc] = useState(
    //     property.photoUrls?.[0] || "/placeholder.jpg"
    //   );

    return (
        <div className={`${property.availStatus ? "bg-white" : "bg-orange-200"} rounded-xl overflow-hidden shadow-lg w-full flex h-40 mb-5`}>
            <div className="relative w-1/3">
                <Image
                    src="/placeholder.jpg"
                    alt={property.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                // onError={() => setImgSrc("/placeholder.jpg")}
                />
                {!property.availStatus &&
                    <HoverCard openDelay={10} closeDelay={100}>
                        <HoverCardTrigger asChild>
                            <div className="absolute top-2.5 left-2 cursor-pointer p-1.5 rounded-full bg-orange-200 text-primary-500"><InfoIcon size={16} /></div>
                        </HoverCardTrigger>
                        <HoverCardContent className="flex w-64 flex-col gap-0.5 bg-white p-2.5 border-primary-300">
                            <span className="font-semibold inline text-primary-700  text-xs rounded mb-0.5">Engaged</span>
                            <div className="text-xs">This means the agent has started accepting applications for this property.</div>
                            <div className="text-xs mt-0.5">Chances of getting it is 50/50.</div>
                        </HoverCardContent>
                    </HoverCard>}
                <div className="absolute bottom-2 left-2 flex gap-1 flex-col">
                    {1 && (
                        <span className="bg-white/80 text-black text-xs font-semibold px-2 py-1 rounded-full w-fit">
                            Pets
                        </span>
                    )}
                    {1 && (
                        <span className="bg-white/80 text-black text-xs font-semibold px-2 py-1 rounded-full">
                            Parking
                        </span>
                    )}
                </div>
            </div>
            <div className="w-2/3 p-4 flex flex-col justify-between">
                <div>
                    <div className="flex justify-between items-start">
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
                        {showFavoriteButton && (
                            <button
                                className="bg-white rounded-full p-1"
                                onClick={onFavoriteToggle}
                            >
                                <Heart
                                    className={`w-4 h-4 ${isFavorite ? "text-red-500 fill-red-500" : "text-gray-600"
                                        }`}
                                />
                            </button>
                        )}
                    </div>
                    <p className="text-gray-600 mb-1 text-sm">
                        {property?.location?.address}, {property?.location?.city}
                    </p>
                    <div className="flex text-sm items-center">
                        <Star className="w-3 h-3 text-yellow-400 mr-1" />
                        <span className="font-semibold">
                            {property.averageRating.toFixed(1)}
                        </span>
                        <span className="text-gray-600 ml-1">
                            ({property.numberOfReviews} Reviews)
                        </span>
                    </div>
                </div>
                <div className="flex justify-between items-center text-sm">
                    <div className="flex gap-2 text-gray-600">
                        <span className="flex items-center">
                            <Bed className="w-4 h-4 mr-1" />
                            {property.beds}
                        </span>
                        <span className="flex items-center">
                            <Bath className="w-4 h-4 mr-1" />
                            {property.baths}
                        </span>
                        <span className="flex items-center">
                            <House className="w-4 h-4 mr-1" />
                            {property.sqft}
                        </span>
                    </div>

                    <p className="text-base font-bold">
                        ${property.pricePerMonth.toFixed(0)}{" "}
                        <span className="text-gray-600 text-base font-normal"> /mo</span>
                    </p>
                </div>
            </div>
        </div>
    );
};

=======
import { Bath, Bed, Heart, House, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const CardCompact = ({
    property,
    isFavorite,
    onFavoriteToggle,
    showFavoriteButton = true,
    propertyLink,
}: CardProps) => {

    //   const [imgSrc, setImgSrc] = useState(
    //     property.photoUrls?.[0] || "/placeholder.jpg"
    //   );

    return (
        <div className="bg-white rounded-xl overflow-hidden shadow-lg w-full flex h-40 mb-5">
            <div className="relative w-1/3">
                <Image
                    src="/placeholder.jpg"
                    alt={property.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                // onError={() => setImgSrc("/placeholder.jpg")}
                />
                <div className="absolute bottom-2 left-2 flex gap-1 flex-col">
                    {1 && (
                        <span className="bg-white/80 text-black text-xs font-semibold px-2 py-1 rounded-full w-fit">
                            Pets
                        </span>
                    )}
                    {1 && (
                        <span className="bg-white/80 text-black text-xs font-semibold px-2 py-1 rounded-full">
                            Parking
                        </span>
                    )}
                </div>
            </div>
            <div className="w-2/3 p-4 flex flex-col justify-between">
                <div>
                    <div className="flex justify-between items-start">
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
                        {showFavoriteButton && (
                            <button
                                className="bg-white rounded-full p-1"
                                onClick={onFavoriteToggle}
                            >
                                <Heart
                                    className={`w-4 h-4 ${isFavorite ? "text-red-500 fill-red-500" : "text-gray-600"
                                        }`}
                                />
                            </button>
                        )}
                    </div>
                    <p className="text-gray-600 mb-1 text-sm">
                        {property?.location?.address}, {property?.location?.city}
                    </p>
                    <div className="flex text-sm items-center">
                        <Star className="w-3 h-3 text-yellow-400 mr-1" />
                        <span className="font-semibold">
                            {property.averageRating.toFixed(1)}
                        </span>
                        <span className="text-gray-600 ml-1">
                            ({property.numberOfReviews} Reviews)
                        </span>
                    </div>
                </div>
                <div className="flex justify-between items-center text-sm">
                    <div className="flex gap-2 text-gray-600">
                        <span className="flex items-center">
                            <Bed className="w-4 h-4 mr-1" />
                            {property.beds}
                        </span>
                        <span className="flex items-center">
                            <Bath className="w-4 h-4 mr-1" />
                            {property.baths}
                        </span>
                        <span className="flex items-center">
                            <House className="w-4 h-4 mr-1" />
                            {property.sqft}
                        </span>
                    </div>

                    <p className="text-base font-bold">
                        ${property.pricePerMonth.toFixed(0)}{" "}
                        <span className="text-gray-600 text-base font-normal"> /mo</span>
                    </p>
                </div>
            </div>
        </div>
    );
};

>>>>>>> dc674329f07e3ad51545dfaf9c7f724d1d01481a
export default CardCompact;