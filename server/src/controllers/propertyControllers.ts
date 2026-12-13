<<<<<<< HEAD
import type { Request, Response } from "express";
import { PrismaClient, Prisma, Amenity } from "@prisma/client";
import { wktToGeoJSON } from "@terraformer/wkt";
import { S3Client } from "@aws-sdk/client-s3";
import type { Highlight, Location } from "@prisma/client";
import { Upload } from "@aws-sdk/lib-storage";
import axios from "axios";

const prisma = new PrismaClient();

const s3Client = new S3Client({
    region: process.env.AWS_REGION,
});

export const getProperties = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const {
            favoriteIds,
            priceMin,
            priceMax,
            beds,
            baths,
            propertyType,
            squareFeetMin,
            squareFeetMax,
            amenities,
            availableFrom,
            latitude,
            longitude,
        } = req.query;

        let whereConditions: Prisma.Sql[] = [];

        if (favoriteIds) {
            const favoriteIdsArray = (favoriteIds as string).split(",").map(Number);
            whereConditions.push(
                Prisma.sql`p.id IN (${Prisma.join(favoriteIdsArray)})`
            );
        }

        if (priceMin) {
            whereConditions.push(
                Prisma.sql`p."pricePerMonth" >= ${Number(priceMin)}`
            );
        }

        if (priceMax) {
            whereConditions.push(
                Prisma.sql`p."pricePerMonth" <= ${Number(priceMax)}`
            );
        }

        if (beds && beds !== "any") {
            whereConditions.push(Prisma.sql`p.beds >= ${Number(beds)}`);
        }

        if (baths && baths !== "any") {
            whereConditions.push(Prisma.sql`p.baths >= ${Number(baths)}`);
        }

        if (squareFeetMin) {
            whereConditions.push(
                Prisma.sql`p."squareFeet" >= ${Number(squareFeetMin)}`
            );
        }

        if (squareFeetMax) {
            whereConditions.push(
                Prisma.sql`p."squareFeet" <= ${Number(squareFeetMax)}`
            );
        }

        if (propertyType && propertyType !== "any") {
            whereConditions.push(
                Prisma.sql`p."propertyType" = ${propertyType}::"PropertyType"`
            );
        }

        if (amenities && amenities !== "any") {
            const amenitiesArray = (amenities as string).split(",");
            whereConditions.push(Prisma.sql`p.amenities @> ${amenitiesArray}`);
        }

        if (availableFrom && availableFrom !== "any") {
            const availableFromDate =
                typeof availableFrom === "string" ? availableFrom : null;
            if (availableFromDate) {
                const date = new Date(availableFromDate);
                if (!isNaN(date.getTime())) {
                    whereConditions.push(
                        Prisma.sql`EXISTS (
                  SELECT 1 FROM "Lease" l 
                  WHERE l."propertyId" = p.id 
                  AND l."startDate" <= ${date.toISOString()}
                )`
                    );
                }
            }
        }

        if (latitude && longitude) {
            const lat = parseFloat(latitude as string);
            const lng = parseFloat(longitude as string);
            const radiusInKilometers = 1000;
            const degrees = radiusInKilometers / 111; // Converts kilometers to degrees

            whereConditions.push(
                Prisma.sql`ST_DWithin(
              l.coordinates::geometry,
              ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326),
              ${degrees}
            )`
            );
        }

        whereConditions.push(
            Prisma.sql`p."publishStatus" = true AND p."activeStatus" = true AND p."pendingStatus" = false AND p."deleteStatus" = false`
        );

        const completeQuery = Prisma.sql`
          SELECT 
            p.*,
            json_build_object(
              'id', l.id,
              'address', l.address,
              'city', l.city,
              'state', l.state,
              'country', l.country,
              'postalCode', l."postalCode",
              'coordinates', json_build_object(
                'longitude', ST_X(l."coordinates"::geometry),
                'latitude', ST_Y(l."coordinates"::geometry)
              )
            ) as location
          FROM "Property" p
          JOIN "Location" l ON p."locationId" = l.id
          ${whereConditions.length > 0
                ? Prisma.sql`WHERE ${Prisma.join(whereConditions, " AND ")}`
                : Prisma.empty
            }
        `;
        const properties = await prisma.$queryRaw(completeQuery);

        res.status(200).json({ success: true, data: properties, error: null });
    } catch (error: any) {
        res.status(500)
            .json({ success: false, error: "Something went wrong! Try again" });
    }
};

export const getProperty = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.params;
        const property = await prisma.property.findUnique({
            where: { id: Number(id) },
            include: {
                location: true,
                applications: {
                    orderBy: {
                        createdAt: 'asc', // or 'asc' for ascending
                    },
                },
            }
        });

        if (property) {
            const coordinates: { coordinates: string }[] =
                await prisma.$queryRaw`SELECT ST_asText(coordinates) as coordinates from "Location" where id = ${property.location.id}`;

            const geoJSON: any = wktToGeoJSON(coordinates[0]?.coordinates || "");
            const longitude = geoJSON.coordinates[0];
            const latitude = geoJSON.coordinates[1];

            const propertyWithCoordinates = {
                ...property,
                location: {
                    ...property.location,
                    coordinates: {
                        longitude,
                        latitude,
                    },
                },
            };
            res.status(200).json({ success: true, data: propertyWithCoordinates, error: null });
        }

    }
    catch (error: any) {
        res.status(500)
            .json({ success: false, error: "Something went wrong! Try again" });
    }
};

export const createProperty = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const files = req.files as Express.Multer.File[];
        const {
            name,
            description,
            mediaUrls,
            pricePerMonth,
            otherFees,
            totalFee,
            applicationFee,
            isPetsAllowed,
            isParkingIncluded,
            propertyType,
            amenities,
            highlights,
            beds,
            baths,
            squareFeet,
            address,
            city,
            state,
            country,
            postalCode,
            activeStatus,
            managerId
        } = req.body;


        const geocodingUrl = `https://nominatim.openstreetmap.org/search?${new URLSearchParams(
            {
                q: `${city}, ${postalCode}, ${country}`, // Combined string
                format: "json",
                limit: "1",
            }
        ).toString()}`;
        const geocodingResponse = await axios.get(geocodingUrl, {
            headers: {
                "User-Agent": "RealEstateApp/1.0 (tik.eskanor@gmail.com)",
            },
        });


        const [longitude, latitude] =
            geocodingResponse.data[0]?.lon && geocodingResponse.data[0]?.lat
                ? [
                    parseFloat(geocodingResponse.data[0]?.lon),
                    parseFloat(geocodingResponse.data[0]?.lat),
                ]
                : [0, 0];

        // create location
        const [location] = await prisma.$queryRaw<Location[]>`
          INSERT INTO "Location" (address, city, state, country, "postalCode", coordinates)
          VALUES (${address}, ${city}, ${state}, ${country}, ${postalCode}, ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326))
          RETURNING id, address, city, state, country, "postalCode", ST_AsText(coordinates) as coordinates;
        `;

        // create property
        const newProperty = await prisma.property.create({
            data: {
                name,
                description,
                mediaUrls,
                propertyType,
                amenities: amenities.length > 0 ? amenities as Amenity[] : [],
                highlights: highlights.length > 0 ? highlights as Highlight[] : [],
                isPetsAllowed: isPetsAllowed === "true",
                isParkingIncluded: isParkingIncluded === "true",
                pricePerMonth: parseFloat(pricePerMonth),
                otherFees: parseFloat(otherFees),
                totalFee: parseFloat(totalFee),
                applicationFee: parseFloat(applicationFee),
                beds: parseInt(beds),
                baths: parseFloat(baths),
                squareFeet: parseInt(squareFeet),
                activeStatus: activeStatus === "true",
                location: {
                    connect: { id: location?.id || 0 }
                },

                manager: {
                    connect: { id: parseInt(managerId) }
                },
            },
            include: {
                location: true,
                manager: true,
            },
        });

        res.status(201).json({ success: true, data: newProperty, error: null })
    } catch (err: any) {
        console.log(err.message)
        res
            .status(500)
            .json({ success: false, error: "Error creating property" });
    }
};

export const updateProperty = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.params
        const {
            name,
            description,
            mediaUrls,
            pricePerMonth,
            otherFees,
            totalFee,
            applicationFee,
            isPetsAllowed,
            isParkingIncluded,
            propertyType,
            amenities,
            highlights,
            beds,
            baths,
            squareFeet,
            address,
            city,
            state,
            country,
            postalCode,
            activeStatus,
            managerId
        } = req.body;



        const geocodingUrl = `https://nominatim.openstreetmap.org/search?${new URLSearchParams(
            {
                q: `${city}, ${postalCode}, ${country}`, // Combined string
                format: "json",
                limit: "1",
            }
        ).toString()}`;
        const geocodingResponse = await axios.get(geocodingUrl, {
            headers: {
                "User-Agent": "RealEstateApp/1.0 (tik.eskanor@gmail.com)",
            },
        });


        const [longitude, latitude] =
            geocodingResponse.data[0]?.lon && geocodingResponse.data[0]?.lat
                ? [
                    parseFloat(geocodingResponse.data[0]?.lon),
                    parseFloat(geocodingResponse.data[0]?.lat),
                ]
                : [0, 0];

        // create location
        const [location] = await prisma.$queryRaw<Location[]>`
          INSERT INTO "Location" (address, city, state, country, "postalCode", coordinates)
          VALUES (${address}, ${city}, ${state}, ${country}, ${postalCode}, ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326))
          RETURNING id, address, city, state, country, "postalCode", ST_AsText(coordinates) as coordinates;
        `;

        // create property
        const property = await prisma.property.update({
            where: { id: Number(id), managerId: Number(managerId) },
            data: {
                name,
                description,
                mediaUrls,
                propertyType,
                amenities: amenities.length > 0 ? amenities as Amenity[] : [],
                highlights: highlights.length > 0 ? highlights as Highlight[] : [],
                isPetsAllowed: isPetsAllowed === "true",
                isParkingIncluded: isParkingIncluded === "true",
                pricePerMonth: parseFloat(pricePerMonth),
                otherFees: parseFloat(otherFees),
                totalFee: parseFloat(totalFee),
                applicationFee: parseFloat(applicationFee),
                beds: parseInt(beds),
                baths: parseFloat(baths),
                squareFeet: parseInt(squareFeet),
                activeStatus: activeStatus === "true",
                location: {
                    connect: { id: location?.id || 0 }
                },

            },
            include: {
                location: true,
            },
        });

        res.status(201).json({ success: true, data: property, error: null })
    } catch (err: any) {
        console.log(err.message)
        res
            .status(500)
            .json({ success: false, error: "Error updating property" });
    }
};

export const updatePropertyImageRecord = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const id = req.params.id;
        const media = req.body;

        let result = await prisma.property.update({
            where: { id: Number(id) },
            data: { mediaUrls: JSON.stringify(media) }
        })

        if (!result) {
            res.status(500)
                .json({ success: false, error: "Failed to update image record" });
        }

        res.status(201).json({ success: true, error: null });

    } catch (error: any) {
        console.log(error.message)
        res
            .status(500)
            .json({ success: false, error: "Something went wrong with server. Try again" });
    }
};

export const updatePropertyStatus = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const id = req.params.id;

        let result = await prisma.property.update({
            where: { id: Number(id) },
            data: { pendingStatus: false }
        })

        res.status(201).json({ success: true, error: null });

    } catch (error: any) {
        console.log(error.message)
        res
            .status(500)
            .json({ success: false, error: "Something went wrong with server. Try again" });
    }
};

export const deleteProperty = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const id = req.params.id;

        let result = await prisma.property.update({
            where: { id: Number(id) },
            data: { deleteStatus: true }
        })

        res.status(200).json({ success: true, error: null });

    } catch (error: any) {
        console.log(error.message)
        res
            .status(500)
            .json({ success: false, error: "Something went wrong with server. Try again" });
    }
=======
import type { Request, Response } from "express";
import { PrismaClient, Prisma, Amenity } from "@prisma/client";
import { wktToGeoJSON } from "@terraformer/wkt";
import { S3Client } from "@aws-sdk/client-s3";
import type { Highlight, Location } from "@prisma/client";
import { Upload } from "@aws-sdk/lib-storage";
import axios from "axios";

const prisma = new PrismaClient();

const s3Client = new S3Client({
    region: process.env.AWS_REGION,
});

export const getProperties = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const {
            favoriteIds,
            priceMin,
            priceMax,
            beds,
            baths,
            propertyType,
            squareFeetMin,
            squareFeetMax,
            amenities,
            availableFrom,
            latitude,
            longitude,
        } = req.query;

        let whereConditions: Prisma.Sql[] = [];

        if (favoriteIds) {
            const favoriteIdsArray = (favoriteIds as string).split(",").map(Number);
            whereConditions.push(
                Prisma.sql`p.id IN (${Prisma.join(favoriteIdsArray)})`
            );
        }

        if (priceMin) {
            whereConditions.push(
                Prisma.sql`p."pricePerMonth" >= ${Number(priceMin)}`
            );
        }

        if (priceMax) {
            whereConditions.push(
                Prisma.sql`p."pricePerMonth" <= ${Number(priceMax)}`
            );
        }

        if (beds && beds !== "any") {
            whereConditions.push(Prisma.sql`p.beds >= ${Number(beds)}`);
        }

        if (baths && baths !== "any") {
            whereConditions.push(Prisma.sql`p.baths >= ${Number(baths)}`);
        }

        if (squareFeetMin) {
            whereConditions.push(
                Prisma.sql`p."squareFeet" >= ${Number(squareFeetMin)}`
            );
        }

        if (squareFeetMax) {
            whereConditions.push(
                Prisma.sql`p."squareFeet" <= ${Number(squareFeetMax)}`
            );
        }

        if (propertyType && propertyType !== "any") {
            whereConditions.push(
                Prisma.sql`p."propertyType" = ${propertyType}::"PropertyType"`
            );
        }

        if (amenities && amenities !== "any") {
            const amenitiesArray = (amenities as string).split(",");
            whereConditions.push(Prisma.sql`p.amenities @> ${amenitiesArray}`);
        }

        if (availableFrom && availableFrom !== "any") {
            const availableFromDate =
                typeof availableFrom === "string" ? availableFrom : null;
            if (availableFromDate) {
                const date = new Date(availableFromDate);
                if (!isNaN(date.getTime())) {
                    whereConditions.push(
                        Prisma.sql`EXISTS (
                  SELECT 1 FROM "Lease" l 
                  WHERE l."propertyId" = p.id 
                  AND l."startDate" <= ${date.toISOString()}
                )`
                    );
                }
            }
        }

        if (latitude && longitude) {
            const lat = parseFloat(latitude as string);
            const lng = parseFloat(longitude as string);
            const radiusInKilometers = 1000;
            const degrees = radiusInKilometers / 111; // Converts kilometers to degrees

            whereConditions.push(
                Prisma.sql`ST_DWithin(
              l.coordinates::geometry,
              ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326),
              ${degrees}
            )`
            );
        }

        const completeQuery = Prisma.sql`
          SELECT 
            p.*,
            json_build_object(
              'id', l.id,
              'address', l.address,
              'city', l.city,
              'state', l.state,
              'country', l.country,
              'postalCode', l."postalCode",
              'coordinates', json_build_object(
                'longitude', ST_X(l."coordinates"::geometry),
                'latitude', ST_Y(l."coordinates"::geometry)
              )
            ) as location
          FROM "Property" p
          JOIN "Location" l ON p."locationId" = l.id
          ${whereConditions.length > 0
                ? Prisma.sql`WHERE ${Prisma.join(whereConditions, " AND ")}`
                : Prisma.empty
            }
        `;
        const properties = await prisma.$queryRaw(completeQuery);

        res.status(200).json({ success: true, data: properties, error: null });
    } catch (error: any) {
        res.status(500)
            .json({ success: false, error: "Something went wrong! Try again" });
    }
};

export const getProperty = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.params;
        const property = await prisma.property.findUnique({
            where: { id: Number(id) },
            include: {
                location: true,
            },
        });

        if (property) {
            const coordinates: { coordinates: string }[] =
                await prisma.$queryRaw`SELECT ST_asText(coordinates) as coordinates from "Location" where id = ${property.location.id}`;

            const geoJSON: any = wktToGeoJSON(coordinates[0]?.coordinates || "");
            const longitude = geoJSON.coordinates[0];
            const latitude = geoJSON.coordinates[1];

            const propertyWithCoordinates = {
                ...property,
                location: {
                    ...property.location,
                    coordinates: {
                        longitude,
                        latitude,
                    },
                },
            };
            res.status(200).json({ success: true, data: propertyWithCoordinates, error: null });
        }

    }
    catch (error: any) {
        res.status(500)
            .json({ success: false, error: "Something went wrong! Try again" });
    }
};

export const createProperty = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const files = req.files as Express.Multer.File[];
        const {
            name,
            description,
            pricePerMonth,
            otherFees,
            totalFee,
            applicationFee,
            isPetsAllowed,
            isParkingIncluded,
            propertyType,
            amenities,
            highlights,
            beds,
            baths,
            squareFeet,
            address,
            city,
            state,
            country,
            postalCode,
            managerId
        } = req.body;


        // const photoUrls = await Promise.all(
        //     files.map(async (file) => {
        //         const uploadParams = {
        //             Bucket: process.env.S3_BUCKET_NAME!,
        //             Key: `properties/${Date.now()}-${file.originalname}`,
        //             Body: file.buffer,
        //             ContentType: file.mimetype,
        //         };

        //         const uploadResult = await new Upload({
        //             client: s3Client,
        //             params: uploadParams,
        //         }).done();

        //         return uploadResult.Location;
        //     })
        // );

        const geocodingUrl = `https://nominatim.openstreetmap.org/search?${new URLSearchParams(
            {
                q: `${city}, ${postalCode}, ${country}`, // Combined string
                format: "json",
                limit: "1",
            }
        ).toString()}`;
        const geocodingResponse = await axios.get(geocodingUrl, {
            headers: {
                "User-Agent": "RealEstateApp/1.0 (tik.eskanor@gmail.com)",
            },
        });

        console.log(geocodingResponse.data)
        const [longitude, latitude] =
            geocodingResponse.data[0]?.lon && geocodingResponse.data[0]?.lat
                ? [
                    parseFloat(geocodingResponse.data[0]?.lon),
                    parseFloat(geocodingResponse.data[0]?.lat),
                ]
                : [0, 0];

        // create location
        const [location] = await prisma.$queryRaw<Location[]>`
          INSERT INTO "Location" (address, city, state, country, "postalCode", coordinates)
          VALUES (${address}, ${city}, ${state}, ${country}, ${postalCode}, ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326))
          RETURNING id, address, city, state, country, "postalCode", ST_AsText(coordinates) as coordinates;
        `;

        // create property
        const newProperty = await prisma.property.create({
            data: {
                name,
                description,
                // photoUrls,
                propertyType,
                amenities: typeof amenities === "string" ? JSON.parse(amenities) as Amenity[] : [],
                highlights: typeof highlights === "string" ? JSON.parse(highlights) as Highlight[] : [],
                isPetsAllowed: isPetsAllowed === "true",
                isParkingIncluded: isParkingIncluded === "true",
                pricePerMonth: parseFloat(pricePerMonth),
                otherFees: parseFloat(otherFees),
                totalFee: parseFloat(totalFee),
                applicationFee: parseFloat(applicationFee),
                beds: parseInt(beds),
                baths: parseFloat(baths),
                squareFeet: parseInt(squareFeet),

                location: {
                    connect: { id: location?.id || 0 }
                },

                // Use connect for manager too
                manager: {
                    connect: { id: parseInt(managerId) }
                },
            },
            include: {
                location: true,
                manager: true,
            },
        });

        res.status(201).json({ success: true, data: newProperty, error: null })
    } catch (err: any) {
        console.log(err.message)
        res
            .status(500)
            .json({ success: false, error: "Error creating property" });
    }
>>>>>>> dc674329f07e3ad51545dfaf9c7f724d1d01481a
};