import type { Request, Response } from "express";
import { Prisma } from "@prisma/client";

import { SEARCH_RADIUS_KM } from "../constants.js";
import { hideApplicantContact } from "./applicationControllers.js";
import { suggestPropertyDetails } from "../helpers/gemini.js";
import { createLocation, geocode, updateLocation, withCoordinates } from "../helpers/location.js";
import { isR2Key, parseMedia, type MediaItem } from "../helpers/media.js";
import { deleteR2Files } from "../helpers/r2.js";
import { createError, prisma } from "../utils.js";

// A new property starts "pending": it shows in search only after the manager pays the
// listing fee (POST /payments, then PUT /payments/update-status).

// GET /properties?priceMin=&priceMax=&beds=&baths=&propertyType=&squareFeetMin=&squareFeetMax=&amenities=Pool,Gym&favoriteIds=1,2&latitude=&longitude=
export const getProperties = async (req: Request, res: Response) => {
    const query = req.query as unknown as {
        favoriteIds?: string;
        priceMin?: number;
        priceMax?: number;
        beds?: number;
        baths?: number;
        propertyType?: string;
        squareFeetMin?: number;
        squareFeetMax?: number;
        amenities?: string[];
        latitude?: number;
        longitude?: number;
    };

    const whereConditions: Prisma.Sql[] = [
        Prisma.sql`p."publishStatus" = true AND p."activeStatus" = true AND p."pendingStatus" = false AND p."deleteStatus" = false`,
    ];

    if (query.favoriteIds) {
        const favoriteIdsArray = query.favoriteIds.split(",").map(Number);
        whereConditions.push(Prisma.sql`p.id IN (${Prisma.join(favoriteIdsArray)})`);
    }
    if (query.priceMin !== undefined) whereConditions.push(Prisma.sql`p."pricePerMonth" >= ${query.priceMin}`);
    if (query.priceMax !== undefined) whereConditions.push(Prisma.sql`p."pricePerMonth" <= ${query.priceMax}`);
    if (query.beds !== undefined) whereConditions.push(Prisma.sql`p.beds >= ${query.beds}`);
    if (query.baths !== undefined) whereConditions.push(Prisma.sql`p.baths >= ${query.baths}`);
    if (query.squareFeetMin !== undefined) whereConditions.push(Prisma.sql`p."squareFeet" >= ${query.squareFeetMin}`);
    if (query.squareFeetMax !== undefined) whereConditions.push(Prisma.sql`p."squareFeet" <= ${query.squareFeetMax}`);
    if (query.propertyType) whereConditions.push(Prisma.sql`p."propertyType" = ${query.propertyType}`);
    if (query.amenities?.length) {
        whereConditions.push(Prisma.sql`p.amenities @> ${query.amenities}::"Amenity"[]`);
    }

    // within SEARCH_RADIUS_KM of the point (geography distances are in meters)
    if (query.latitude !== undefined && query.longitude !== undefined) {
        whereConditions.push(
            Prisma.sql`ST_DWithin(
              l.coordinates,
              ST_SetSRID(ST_MakePoint(${query.longitude}, ${query.latitude}), 4326)::geography,
              ${SEARCH_RADIUS_KM * 1000}
            )`,
        );
    }

    const properties = await prisma.$queryRaw`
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
            'longitude', ST_X(l.coordinates::geometry),
            'latitude', ST_Y(l.coordinates::geometry)
          )
        ) AS location
      FROM "Property" p
      JOIN "Location" l ON p."locationId" = l.id
      WHERE ${Prisma.join(whereConditions, " AND ")}
      ORDER BY p."postedDate" DESC
    `;

    res.status(200).json({ success: true, data: properties, error: null });
};

// GET /properties/:id (anyone; a signed-in user sees a bit more)
//   applications: the owner manager gets all of them, a tenant gets only their own, others get []
export const getProperty = async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    const property = await prisma.property.findUnique({
        where: { id },
        include: { location: true },
    });

    const isOwner = req.role === "manager" && property?.managerId === req.userId;
    // deleted properties are gone; pending ones are only visible to their manager
    if (!property || property.deleteStatus || (property.pendingStatus && !isOwner)) {
        res.status(404).json({ success: false, data: null, error: "Property not found" });
        return;
    }

    const applications =
        isOwner || req.role === "tenant"
            ? await prisma.application.findMany({
                  where: { propertyId: id, ...(isOwner ? {} : { tenantId: req.userId }) },
                  orderBy: { createdAt: "asc" },
              })
            : [];

    const [propertyWithCoordinates] = await withCoordinates([property]);
    res.status(200).json({
        success: true,
        data: {
            ...propertyWithCoordinates,
            applications: isOwner ? applications.map(hideApplicantContact) : applications,
        },
        error: null,
    });
};

// The manager's own property that isn't deleted, or 404.
const findOwnProperty = async (req: Request) => {
    const property = await prisma.property.findFirst({
        where: { id: Number(req.params.id), managerId: req.userId, deleteStatus: false },
    });
    if (!property) throw createError(404, "Property not found");
    return property;
};

// the fields both the create and the update form send
const propertyData = (body: Request["body"]) => ({
    name: body.name,
    description: body.description,
    mediaUrls: JSON.stringify(body.mediaUrls),
    propertyType: body.propertyType,
    amenities: body.amenities,
    highlights: body.highlights,
    isPetsAllowed: body.isPetsAllowed,
    isParkingIncluded: body.isParkingIncluded,
    pricePerMonth: body.pricePerMonth,
    otherFees: body.otherFees,
    // a year's rent plus the other fees (same sum the form shows)
    totalFee: body.pricePerMonth * 12 + body.otherFees,
    applicationFee: body.applicationFee,
    beds: body.beds,
    baths: body.baths,
    squareFeet: body.squareFeet,
    activeStatus: body.activeStatus,
});

const locationData = (body: Request["body"]) => ({
    address: body.address,
    city: body.city,
    state: body.state,
    country: body.country,
    postalCode: body.postalCode,
});

// POST /properties (managers)
export const createProperty = async (req: Request, res: Response) => {
    const coordinates = await geocode(req.body);

    const newProperty = await prisma.$transaction(async (tx) => {
        const locationId = await createLocation(tx, locationData(req.body), coordinates);
        return tx.property.create({
            data: {
                ...propertyData(req.body),
                location: { connect: { id: locationId } },
                manager: { connect: { id: req.userId } },
            },
            include: { location: true, manager: true },
        });
    });

    res.status(201).json({ success: true, data: newProperty, error: null });
};

// PUT /properties/:id (the property's manager). Files left out of mediaUrls are deleted from R2.
export const updateProperty = async (req: Request, res: Response) => {
    const property = await findOwnProperty(req);
    const coordinates = await geocode(req.body);

    const updated = await prisma.$transaction(async (tx) => {
        await updateLocation(tx, property.locationId, locationData(req.body), coordinates);
        return tx.property.update({
            where: { id: property.id },
            data: propertyData(req.body),
            include: { location: true },
        });
    });

    await deleteRemovedMedia(parseMedia(property.mediaUrls), req.body.mediaUrls);
    res.status(201).json({ success: true, data: updated, error: null });
};

// Deletes from R2 the files that were in the old list but not in the new one.
// Runs after the database is updated; a storage problem is logged, not shown to the user.
const deleteRemovedMedia = async (before: MediaItem[], after: MediaItem[]) => {
    const kept = new Set(after.map((item) => item.key));
    const removed = before.map((item) => item.key).filter((key) => !kept.has(key) && isR2Key(key));
    try {
        await deleteR2Files(removed);
    } catch (error) {
        console.log("Could not delete removed media from R2", error);
    }
};

// PUT /properties/:id/image-update  body: [{ key, mediaType }, ...]
// Saves the new list of photos/videos; the ones taken out are deleted from R2.
export const updatePropertyImageRecord = async (req: Request, res: Response) => {
    const property = await findOwnProperty(req);
    const media: MediaItem[] = req.body;

    await prisma.property.update({
        where: { id: property.id },
        data: { mediaUrls: JSON.stringify(media) },
    });
    await deleteRemovedMedia(parseMedia(property.mediaUrls), media);

    res.status(201).json({ success: true, error: null });
};

// DELETE /properties/:id (the property's manager)
// The property is only marked deleted (applications and payments still point to it). Its media is
// deleted from R2, except the cover photo, which stays so old applications still show a picture.
export const deleteProperty = async (req: Request, res: Response) => {
    const property = await findOwnProperty(req);
    const media = parseMedia(property.mediaUrls);
    const cover = media[0];

    await prisma.property.update({
        where: { id: property.id },
        data: { deleteStatus: true, mediaUrls: JSON.stringify(cover ? [cover] : []) },
    });
    await deleteRemovedMedia(media, cover ? [cover] : []);

    res.status(200).json({ success: true, error: null });
};

// POST /properties/ai-suggestion (managers; multipart form: name + images)
// -> { name, description } suggested by AI from the photos
export const AiGenerateDescriptionSuggestions = async (req: Request, res: Response) => {
    const images = (req.files as Express.Multer.File[] | undefined) ?? [];
    if (images.length === 0) {
        res.status(400).json({ success: false, error: "Add at least one image to get a suggestion" });
        return;
    }

    const data = await suggestPropertyDetails(String(req.body?.name ?? ""), images);
    res.status(200).json({ success: true, data, error: null });
};
