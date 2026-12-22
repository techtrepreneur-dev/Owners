import type { NextFunction, Request, Response } from "express";

import { withMediaLinks } from "../helpers/media.js";

// Adds the full link to every photo/video in a response, wherever a property appears
// (property pages, search, dashboards, applications, favorites), so the frontend never has
// to know where R2 files live. See withMediaLinks in helpers/media.ts.

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null && Object.getPrototypeOf(value) === Object.prototype;

function addLinks(value: unknown): unknown {
    if (Array.isArray(value)) return value.map(addLinks);
    if (!isPlainObject(value)) return value; // strings, numbers, Dates...

    const copy: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) {
        copy[key] = key === "mediaUrls" && typeof item === "string" ? withMediaLinks(item) : addLinks(item);
    }
    return copy;
}

export const mediaLinks = (_req: Request, res: Response, next: NextFunction) => {
    const json = res.json.bind(res);
    res.json = (body?: unknown) => json(addLinks(body));
    next();
};
