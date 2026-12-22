import type { Request, Response } from "express";
import type { Application, ApplicationStatus, Prisma } from "@prisma/client";

import { MAX_APPROVED_APPLICATIONS } from "../constants.js";
import { createError, prisma, type Tx } from "../utils.js";
import { sendApplicationApprovedEmail } from "../helpers/sendEmail.js";

// A tenant applies by paying the application fee (see paymentController.ts, which creates the
// application once Paystack confirms the payment). The property's manager then approves,
// declines or closes it.

// Applications the signed-in user may see: a tenant's own, or those on a manager's properties.
const mine = (req: Request): Prisma.ApplicationWhereInput =>
    req.role === "tenant" ? { tenantId: req.userId } : { property: { managerId: req.userId } };

// What the other side may see of a person. Never the whole row: a manager's has their NIN and address.
const publicPerson = {
    select: { id: true, role: true, firstName: true, lastName: true, email: true, phone: true },
} as const;

const withDetails = {
    property: { include: { location: true, manager: publicPerson } },
    tenant: publicPerson,
} satisfies Prisma.ApplicationInclude;

type ApplicationWithDetails = Prisma.ApplicationGetPayload<{ include: typeof withDetails }>;

// Phone and email are shared only once the application is approved (or closed). Before that the
// other side gets empty strings; users always see their own.
const contactIsShared = (status: ApplicationStatus) => status === "Approved" || status === "Closed";

// The contact a tenant typed on the application form, as their property's manager may see it.
export const hideApplicantContact = <T extends Pick<Application, "status" | "email" | "phoneNumber">>(application: T): T =>
    contactIsShared(application.status) ? application : { ...application, email: "", phoneNumber: "" };

function hideContact(application: ApplicationWithDetails, role: Request["role"]): ApplicationWithDetails {
    if (contactIsShared(application.status)) return application;

    const noContact = { email: "", phone: "" };
    if (role === "manager") {
        return { ...hideApplicantContact(application), tenant: { ...application.tenant, ...noContact } };
    }
    const { property } = application;
    return { ...application, property: { ...property, manager: { ...property.manager, ...noContact } } };
}

// An approved or closed application means the property is taken; otherwise it's available again.
export async function refreshAvailability(tx: Tx, propertyId: number) {
    const taken = await tx.application.count({
        where: { propertyId, status: { in: ["Approved", "Closed"] } },
    });
    await tx.property.update({ where: { id: propertyId }, data: { availStatus: taken === 0 } });
}

// Locks the property row until the transaction ends, so two approvals at the same moment
// can't both pass the "2 approved" check.
async function lockProperty(tx: Tx, propertyId: number) {
    await tx.$queryRaw`SELECT id FROM "Property" WHERE id = ${propertyId} FOR UPDATE`;
}

// An application on one of the signed-in manager's properties, or 404.
async function findManagersApplication(tx: Tx, req: Request, id: number) {
    const application = await tx.application.findFirst({
        where: { id, property: { managerId: req.userId } },
        include: { tenant: true, property: true },
    });
    if (!application) throw createError(404, "Application not found");
    return application;
}

// GET /applications/:id/:type (id = the signed-in user's id, type = their role)
export const listApplications = async (req: Request, res: Response) => {
    if (Number(req.params.id) !== req.userId || req.params.type !== req.role) {
        res.status(403).json({ success: false, error: "You can only see your own applications" });
        return;
    }

    const applications = await prisma.application.findMany({
        where: mine(req),
        include: withDetails,
        orderBy: { createdAt: "desc" },
    });

    res.status(200).json({
        success: true,
        data: applications.map((application) => hideContact(application, req.role)),
        error: null,
    });
};

// GET /applications/:id
export const getApplication = async (req: Request, res: Response) => {
    const application = await prisma.application.findFirst({
        where: { id: Number(req.params.id), ...mine(req) },
        include: withDetails,
    });

    if (!application) {
        res.status(404).json({ success: false, data: null, error: "Application not found" });
        return;
    }
    res.status(200).json({ success: true, data: hideContact(application, req.role), error: null });
};

// PUT /applications/approve { id } (manager). At most MAX_APPROVED_APPLICATIONS per property.
export const approveApplication = async (req: Request, res: Response) => {
    const id = Number(req.body.id);

    const application = await prisma.$transaction(async (tx) => {
        const found = await findManagersApplication(tx, req, id);
        if (found.status === "Closed") throw createError(409, "This application is already closed");
        if (found.status === "Approved") return found;

        await lockProperty(tx, found.propertyId);
        const approvedCount = await tx.application.count({
            where: { propertyId: found.propertyId, status: "Approved" },
        });
        if (approvedCount >= MAX_APPROVED_APPLICATIONS) {
            throw createError(409, `Can only approve ${MAX_APPROVED_APPLICATIONS} applications for 1 property at a time`);
        }

        const approved = await tx.application.update({ where: { id }, data: { status: "Approved" } });
        await tx.property.update({ where: { id: found.propertyId }, data: { availStatus: false } });

        await sendApplicationApprovedEmail(
            found.tenant.firstName,
            found.tenant.email,
            found.property.name,
        );
        return approved;
    });

    res.status(201).json({ success: true, data: application, error: null });
};

// PUT /applications/close { id } (manager): the deal is done. Every other open application
// for the property is declined.
export const closeApplication = async (req: Request, res: Response) => {
    const id = Number(req.body.id);

    await prisma.$transaction(async (tx) => {
        const found = await findManagersApplication(tx, req, id);
        await lockProperty(tx, found.propertyId);

        await tx.application.update({ where: { id }, data: { status: "Closed" } });
        await tx.application.updateMany({
            where: { propertyId: found.propertyId, id: { not: id }, status: { in: ["Pending", "Approved"] } },
            data: { status: "Denied" },
        });
        await tx.property.update({ where: { id: found.propertyId }, data: { availStatus: false } });

        // uncomment when admin dashboard is ready
        // await tx.property.update({ where: { id: found.propertyId }, data: { publishStatus: false } });
    });

    res.status(201).json({ success: true, error: null });
};

// PUT /applications/edit/:id { name?, email?, phoneNumber?, message? } (the tenant who applied)
export const editApplication = async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const { name, email, phoneNumber, message } = req.body;

    const found = await prisma.application.findFirst({ where: { id, tenantId: req.userId } });
    if (!found) {
        res.status(404).json({ success: false, error: "Application not found" });
        return;
    }

    const application = await prisma.application.update({
        where: { id },
        data: { name, email, phoneNumber, message },
    });
    res.status(201).json({ success: true, data: application, error: null });
};

// POST /applications/cancle { id }
//   tenant: deletes their application
//   manager: declines it (the property becomes available again if nothing else is approved or closed)
export const cancleApplication = async (req: Request, res: Response) => {
    const id = Number(req.body.id);

    if (req.role === "tenant") {
        const { count } = await prisma.application.deleteMany({ where: { id, tenantId: req.userId } });
        if (count === 0) {
            res.status(404).json({ success: false, error: "Application not found" });
            return;
        }
        res.status(201).json({ success: true, error: null });
        return;
    }

    await prisma.$transaction(async (tx) => {
        const found = await findManagersApplication(tx, req, id);
        await lockProperty(tx, found.propertyId);
        await tx.application.update({ where: { id }, data: { status: "Denied" } });
        await refreshAvailability(tx, found.propertyId);
    });

    res.status(201).json({ success: true, error: null });
};

// POST /applications/delete-multiple { ids }: a tenant's own applications, or applications
// on a manager's properties. Ids that aren't the user's are skipped.
export const deleteMultipleApplications = async (req: Request, res: Response) => {
    const ids: number[] = req.body.ids;

    const deleted = await prisma.$transaction(async (tx) => {
        const applications = await tx.application.findMany({
            where: { id: { in: ids }, ...mine(req) },
            select: { id: true, propertyId: true },
        });
        await tx.application.deleteMany({ where: { id: { in: applications.map((a) => a.id) } } });

        for (const propertyId of new Set(applications.map((a) => a.propertyId))) {
            await refreshAvailability(tx, propertyId);
        }
        return applications.length;
    });

    res.status(201).json({ success: true, data: { count: deleted }, error: null });
};

// POST /applications/decline-multiple { ids } (manager): declines applications on their properties.
export const declineMultipleApplications = async (req: Request, res: Response) => {
    const ids: number[] = req.body.ids;

    const declined = await prisma.$transaction(async (tx) => {
        const applications = await tx.application.findMany({
            where: { id: { in: ids }, property: { managerId: req.userId }, status: { not: "Closed" } },
            select: { id: true, propertyId: true },
        });
        await tx.application.updateMany({
            where: { id: { in: applications.map((a) => a.id) } },
            data: { status: "Denied" },
        });

        for (const propertyId of new Set(applications.map((a) => a.propertyId))) {
            await refreshAvailability(tx, propertyId);
        }
        return applications.length;
    });

    res.status(201).json({ success: true, data: { count: declined }, error: null });
};
