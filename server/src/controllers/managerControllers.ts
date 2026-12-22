import type { Request, Response } from "express";

import { withCoordinates } from "../helpers/location.js";
import { prisma } from "../utils.js";

// /managers/:id/... : :id must be the signed-in manager.
const isSelf = (req: Request, res: Response) => {
    if (Number(req.params.id) !== req.userId) {
        res.status(403).json({ success: false, error: "You can only see or change your own account" });
        return false;
    }
    return true;
};

// GET /managers/:id
export const getManager = async (req: Request, res: Response) => {
    if (!isSelf(req, res)) return;

    const manager = await prisma.manager.findUnique({ where: { id: req.userId } });
    if (!manager) {
        res.status(404).json({ success: false, data: null, error: "Manager not found" });
        return;
    }
    res.status(200).json({ success: true, data: manager, error: null });
};

// PUT /managers/:id { firstName?, lastName?, phone?, state?, city?, address? }
export const updateManager = async (req: Request, res: Response) => {
    if (!isSelf(req, res)) return;

    const { firstName, lastName, phone, state, city, address } = req.body;
    const manager = await prisma.manager.update({
        where: { id: req.userId },
        data: { firstName, lastName, phone, state, city, address },
    });

    res.status(201).json({ success: true, data: manager, error: null });
};

// GET /managers/:id/properties: all of the manager's properties that aren't deleted (pending ones too)
export const getManagerProperties = async (req: Request, res: Response) => {
    if (!isSelf(req, res)) return;

    const properties = await prisma.property.findMany({
        where: { managerId: req.userId, deleteStatus: false },
        include: { location: true },
        orderBy: { postedDate: "desc" },
    });

    res.status(200).json({ success: true, data: await withCoordinates(properties), error: null });
};
