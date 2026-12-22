import { Prisma } from "@prisma/client";

import { GEOCODER_USER_AGENT } from "../constants.js";
import { prisma, type Tx } from "../utils.js";

// Location.coordinates is a PostGIS geography(Point, 4326) column. Prisma can't read or write it,
// so it's done with raw SQL here. PostGIS points are (longitude, latitude).

export type Coordinates = { longitude: number; latitude: number };

export type LocationInput = {
    address: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
};

// Address -> coordinates with OpenStreetMap's Nominatim, searching "city, postalCode, country" like before.
// Gives { 0, 0 } when the place isn't found, so saving a property never fails because of it.
export async function geocode(place: { city: string; postalCode: string; country: string }): Promise<Coordinates> {
    const params = new URLSearchParams({
        q: `${place.city}, ${place.postalCode}, ${place.country}`,
        format: "json",
        limit: "1",
    });

    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
            headers: { "User-Agent": GEOCODER_USER_AGENT },
            signal: AbortSignal.timeout(8000),
        });
        const results = (await response.json()) as { lat?: string; lon?: string }[];
        const first = results[0];
        if (first?.lat && first?.lon) return { longitude: parseFloat(first.lon), latitude: parseFloat(first.lat) };
    } catch (error) {
        console.log("Geocoding failed", error);
    }
    return { longitude: 0, latitude: 0 };
}

const point = (c: Coordinates) => Prisma.sql`ST_SetSRID(ST_MakePoint(${c.longitude}, ${c.latitude}), 4326)`;

export async function createLocation(tx: Tx, input: LocationInput, coordinates: Coordinates) {
    const [location] = await tx.$queryRaw<{ id: number }[]>`
      INSERT INTO "Location" (address, city, state, country, "postalCode", coordinates)
      VALUES (${input.address}, ${input.city}, ${input.state}, ${input.country}, ${input.postalCode}, ${point(coordinates)})
      RETURNING id`;
    return location!.id;
}

export async function updateLocation(tx: Tx, id: number, input: LocationInput, coordinates: Coordinates) {
    await tx.$executeRaw`
      UPDATE "Location"
         SET address = ${input.address}, city = ${input.city}, state = ${input.state},
             country = ${input.country}, "postalCode" = ${input.postalCode}, coordinates = ${point(coordinates)}
       WHERE id = ${id}`;
}

// Adds { longitude, latitude } to the location of each property (one query for all of them):
//   property.location.coordinates = { longitude, latitude }
export async function withCoordinates<T extends { location: { id: number } }>(properties: T[]) {
    if (properties.length === 0) return [];

    const ids = [...new Set(properties.map((property) => property.location.id))];
    const rows = await prisma.$queryRaw<{ id: number; longitude: number; latitude: number }[]>`
      SELECT id, ST_X(coordinates::geometry) AS longitude, ST_Y(coordinates::geometry) AS latitude
        FROM "Location"
       WHERE id IN (${Prisma.join(ids)})`;
    const byId = new Map(rows.map((row) => [row.id, { longitude: row.longitude, latitude: row.latitude }]));

    return properties.map((property) => ({
        ...property,
        location: { ...property.location, coordinates: byId.get(property.location.id) ?? null },
    }));
}
