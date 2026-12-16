import type { Request, Response } from "express";

import { withCoordinates } from "../helpers/location.js";
import { prisma } from "../utils.js";

// /tenants/:id/... : :id must be the signed-in tenant.
const isSelf = (req: Request, res: Response) => {
    if (Number(req.params.id) !== req.userId) {
        res.status(403).json({ success: false, error: "You can only see or change your own account" });
        return false;
    }
    return true;
};

// GET /tenants/:id (with their favourite properties)
export const getTenant = async (req: Request, res: Response) => {
    if (!isSelf(req, res)) return;

    const tenant = await prisma.tenant.findUnique({
        where: { id: req.userId },
        include: { favorites: { where: { deleteStatus: false } } },
    });

    if (!tenant) {
        res.status(404).json({ success: false, data: null, error: "No user found" });
        return;
    }
    res.status(200).json({ success: true, data: tenant, error: null });
};

// PUT /tenants/:id { firstName?, lastName?, phone?, state?, city? }
export const updateTenant = async (req: Request, res: Response) => {
    if (!isSelf(req, res)) return;

    const { firstName, lastName, phone, state, city } = req.body;
    const tenant = await prisma.tenant.update({
        where: { id: req.userId },
        data: { firstName, lastName, phone, state, city },
    });

    res.status(201).json({ success: true, data: tenant, error: null });
};

// GET /tenants/:id/current-residences: properties where the tenant's application was approved or closed
export const getCurrentResidences = async (req: Request, res: Response) => {
    if (!isSelf(req, res)) return;

    const properties = await prisma.property.findMany({
        where: {
            deleteStatus: false,
            applications: { some: { tenantId: req.userId, status: { in: ["Approved", "Closed"] } } },
        },
        include: { location: true },
    });

    res.status(200).json({ success: true, data: await withCoordinates(properties), error: null });
};

// POST /tenants/:id/favorites/:propertyId
export const addFavoriteProperty = async (req: Request, res: Response) => {
    if (!isSelf(req, res)) return;
    const propertyId = Number(req.params.propertyId);

    const property = await prisma.property.findFirst({ where: { id: propertyId, deleteStatus: false } });
    if (!property) {
        res.status(404).json({ success: false, data: null, error: "Property not found" });
        return;
    }

    const alreadyFavorite = await prisma.tenant.count({
        where: { id: req.userId, favorites: { some: { id: propertyId } } },
    });
    if (alreadyFavorite) {
        res.status(409).json({ success: false, data: null, error: "Property already in favourites" });
        return;
    }

    const updatedTenant = await prisma.tenant.update({
        where: { id: req.userId },
        data: { favorites: { connect: { id: propertyId } } },
        include: { favorites: true },
    });

    res.status(201).json({ success: true, data: updatedTenant, error: null });
};

// DELETE /tenants/:id/favorites/:propertyId
export const removeFavoriteProperty = async (req: Request, res: Response) => {
    if (!isSelf(req, res)) return;

    const updatedTenant = await prisma.tenant.update({
        where: { id: req.userId },
        data: { favorites: { disconnect: { id: Number(req.params.propertyId) } } },
        include: { favorites: true },
    });

    res.status(200).json({ success: true, data: updatedTenant, error: null });
};
