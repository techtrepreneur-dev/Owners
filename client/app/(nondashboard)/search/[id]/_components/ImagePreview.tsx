<<<<<<< HEAD
"use client";

import { resolveMediaUrl } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import React, { useState } from "react";

const ImagePreviews = ({ medias }: ImagePreviewsProps) => {
    const [currentMediaIndex, setCurrentMediaIndex] = useState(0);

    const handlePrev = () => {
        setCurrentMediaIndex((prev) => (prev === 0 ? medias.length - 1 : prev - 1));
    };

    const handleNext = () => {
        setCurrentMediaIndex((prev) => (prev === medias.length - 1 ? 0 : prev + 1));
    };
    return (
        <div className="relative h-[450px] md:h-[500px]  w-full">
            {medias[currentMediaIndex].mediaType === "image" &&

                <div
                    className={`absolute inset-0 transition-opacity duration-500 ease-in-out opacity-100`}
                >
                    <Image
                        src={resolveMediaUrl(medias[currentMediaIndex].key) || "/singlelisting-2.jpg"}
                        alt={`Property Image`}
                        fill
                        // priority={index == 0}
                        className="object-cover cursor-pointer transition-transform duration-500 ease-in-out"
                    />
                </div>
            }
            {medias[currentMediaIndex].mediaType === "video" &&

                <div
                    className={`absolute inset-0 left-0 top-0 transition-opacity duration-500 ease-in-out opacity-100`}
                >
                    <video src={resolveMediaUrl(medias[currentMediaIndex].key) || ""} autoPlay controls loop className="object-cover w-full h-full" />
                </div>
            }

            <button
                onClick={handlePrev}
                className="absolute left-0 top-1/2 transform -translate-y-1/2 bg-primary-700 opacity-50 p-2 rounded-full focus:outline-none focus:ring focus:ring-secondary-300"
                aria-label="Previous image"
            >
                <ChevronLeft className="text-white" />
            </button>
            <button
                onClick={handleNext}
                className="absolute right-0 top-1/2 transform -translate-y-1/2 bg-primary-700 opacity-50 p-2 rounded-full focus:outline-none focus:ring focus:ring-secondary-300"
                aria-label="Previous image"
            >
                <ChevronRight className="text-white" />
            </button>
        </div>
    );
};

=======
"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import React, { useState } from "react";

const ImagePreviews = ({ images }: ImagePreviewsProps) => {
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    const handlePrev = () => {
        setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    };

    const handleNext = () => {
        setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    };

    return (
        <div className="relative h-[450px] w-full">
            {images.map((image, index) => (
                <div
                    key={image}
                    className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${index === currentImageIndex ? "opacity-100" : "opacity-0"
                        }`}
                >
                    <Image
                        src={image}
                        alt={`Property Image ${index + 1}`}
                        fill
                        priority={index == 0}
                        className="object-cover cursor-pointer transition-transform duration-500 ease-in-out"
                    />
                </div>
            ))}
            <button
                onClick={handlePrev}
                className="absolute left-0 top-1/2 transform -translate-y-1/2 bg-primary-700 bg-opacity-50 p-2 rounded-full focus:outline-none focus:ring focus:ring-secondary-300"
                aria-label="Previous image"
            >
                <ChevronLeft className="text-white" />
            </button>
            <button
                onClick={handleNext}
                className="absolute right-0 top-1/2 transform -translate-y-1/2 bg-primary-700 bg-opacity-50 p-2 rounded-full focus:outline-none focus:ring focus:ring-secondary-300"
                aria-label="Previous image"
            >
                <ChevronRight className="text-white" />
            </button>
        </div>
    );
};

>>>>>>> dc674329f07e3ad51545dfaf9c7f724d1d01481a
export default ImagePreviews;