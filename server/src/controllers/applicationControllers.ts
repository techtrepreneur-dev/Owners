<<<<<<< HEAD
import type { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const listApplications = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { userId, userType } = req.query;

        let whereClause = {};

        if (userId && userType) {
            if (userType === "tenant") {
                whereClause = { tenantId: String(userId) };
            } else if (userType === "manager") {
                whereClause = {
                    property: {
                        managerId: String(userId),
                    },
                };
            }
        }

        const applications = await prisma.application.findMany({
            where: whereClause,
            include: {
                property: {
                    include: {
                        location: true,
                        manager: true,
                    },
                },
                tenant: true,
            },
        });

        res.status(200).json({ success: true, data: applications, error: null });

    } catch (error: any) {
        res.status(500)
            .json({ success: false, error: "Error retrieving applications" });
    }
};

export const createApplication = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const {
            status,
            propertyId,
            tenantId,
            name,
            email,
            phoneNumber,
            message,
        } = req.body;

        const property = await prisma.property.findUnique({
            where: { id: Number(propertyId) }
        });

        if (!property) {
            res.status(404).json({ success: false, error: "Property not found" });
            return;
        }

        // Then create application with lease connection
        const application = await prisma.application.create({
            data: {
                applicationDate: new Date(),
                status,
                name,
                email,
                phoneNumber,
                message,
                property: {
                    connect: { id: Number(propertyId) },
                },
                tenant: {
                    connect: { id: Number(tenantId) },
                }

            },
            include: {
                property: true,
                tenant: true
            },
        });

        res.status(201).json({ success: true, error: null });

    } catch (error: any) {
        console.log(error.message)
        res
            .status(500)
            .json({ success: false, error: "Something went wrong with server. Try again" });
    }
};

export const approveApplication = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id, propertyId } = req.body;

        const property = await prisma.property.findUnique({
            where: {
                id: Number(propertyId),
            },
            select: {
                _count: {
                    select: {
                        applications: {
                            where: {
                                status: 'Approved',
                            },
                        },
                    },
                },
            },
        });

        // Returns: { _count: { applications: 3 } }
        const approvedCount = property?._count.applications;

        if (approvedCount < 2) {
            let application = await prisma.application.update({
                where: { id: Number(id) },
                data: { status: "Approved" }
            });

            await prisma.property.update({
                where: { id: Number(propertyId) },
                data: { availStatus: false }
            });

            res.status(201).json({ success: true, data: application, error: null });
        } else {
            res.status(203).json({ success: false, error: "Can only approve 2 applications for 1 property at a time" });
        }


    } catch (error: any) {
        console.log(error.message)
        res
            .status(500)
            .json({ success: false, error: "Something went wrong with server. Try again" });
    }
};

export const cancleApplication = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id, userType } = req.body;
        let result;
        if (userType === 'tenant') {

            result = await prisma.application.delete({
                where: { id: Number(id) }
            });
        } else {
            result = await prisma.application.update({
                where: { id: Number(id) },
                data: { status: "Denied" }
            })
            const property = await prisma.property.findUnique({
                where: {
                    id: Number(result.propertyId),
                },
                select: {
                    _count: {
                        select: {
                            applications: {
                                where: {
                                    status: 'Approved',
                                },
                            },
                        },
                    },
                },
            });

            // Returns: { _count: { applications: 3 } }
            const approvedCount = property?._count.applications;

            if (approvedCount == 0) {
                await prisma.property.update({
                    where: { id: result.propertyId },
                    data: { availStatus: true }
                })
            }
        }

        res.status(201).json({ success: true, error: null });

    } catch (error: any) {
        console.log(error.message)
        res
            .status(500)
            .json({ success: false, error: "Something went wrong with server. Try again" });
    }
};

export const closeApplication = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.body;

        let result = await prisma.application.update({
            where: { id: Number(id) },
            data: { status: "Closed" }
        })

        if (result) {
            await prisma.application.updateMany({
                where: {
                    propertyId: result.propertyId,
                    status: {
                        in: ["Pending", "Approved"]
                    }
                },
                data: {
                    status: "Denied"
                }
            });

            // uncoment when admin dashboard is ready
            // await prisma.property.update({
            //     where: {
            //         id: result.propertyId,
            //     },
            //     data: {
            //         publishStatus: false
            //     }
            // });

            res.status(201).json({ success: true, error: null });
        }


    } catch (error: any) {
        console.log(error.message)
        res
            .status(500)
            .json({ success: false, error: "Something went wrong with server. Try again" });
    }
};

export const getApplication = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.params;

        let result = await prisma.application.findUnique({
            where: { id: Number(id) }
        })
        res.status(201).json({ success: true, data: result, error: null });

    } catch (error: any) {
        console.log(error.message)
        res
            .status(500)
            .json({ success: false, error: "Something went wrong with server. Try again" });
    }
};

export const editApplication = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.params;
        const data = req.body;

        const application = await prisma.application.update({
            where: { id: Number(id) },
            data: data
        });

        res.status(201).json({ success: true, error: null });

    } catch (error: any) {
        console.log(error.message)
        res
            .status(500)
            .json({ success: false, error: "Something went wrong with server. Try again" });
    }
};

export const deleteMultipleApplications = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { ids } = req.body;

        const result = await prisma.application.deleteMany({
            where: {
                id: {
                    in: ids, // Pass an array of IDs (e.g., [1, 2, 3] or ['uuid-1', 'uuid-2'])
                },
            },
        });
        res.status(201).json({ success: true, error: null });

    } catch (error: any) {
        console.log(error.message)
        res
            .status(500)
            .json({ success: false, error: "Something went wrong with server. Try again" });
    }
};



export const declineMultipleApplications = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { ids } = req.body;

        const result = await prisma.application.updateMany({
            where: {
                id: {
                    in: ids, // Pass an array of IDs (e.g., [1, 2, 3] or ['uuid-1', 'uuid-2'])
                },
            },
            data: { status: "Denied" }
        })
        res.status(201).json({ success: true, error: null });

    } catch (error: any) {
        console.log(error.message)
        res
            .status(500)
            .json({ success: false, error: "Something went wrong with server. Try again" });
    }
=======
import type { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const listApplications = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { userId, userType } = req.query;

        let whereClause = {};

        if (userId && userType) {
            if (userType === "tenant") {
                whereClause = { tenantId: String(userId) };
            } else if (userType === "manager") {
                whereClause = {
                    property: {
                        managerId: String(userId),
                    },
                };
            }
        }

        const applications = await prisma.application.findMany({
            where: whereClause,
            include: {
                property: {
                    include: {
                        location: true,
                        manager: true,
                    },
                },
                tenant: true,
            },
        });

        res.status(200).json({ success: true, data: applications, error: null });

    } catch (error: any) {
        res.status(500)
            .json({ success: false, error: "Error retrieving applications" });
    }
};

export const createApplication = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const {
            status,
            propertyId,
            tenantId,
            name,
            email,
            phoneNumber,
            message,
        } = req.body;

        const property = await prisma.property.findUnique({
            where: { id: Number(propertyId) }
        });

        if (!property) {
            res.status(404).json({ success: false, error: "Property not found" });
            return;
        }

        // Then create application with lease connection
        const application = await prisma.application.create({
            data: {
                applicationDate: new Date(),
                status,
                name,
                email,
                phoneNumber,
                message,
                property: {
                    connect: { id: Number(propertyId) },
                },
                tenant: {
                    connect: { id: Number(tenantId) },
                }

            },
            include: {
                property: true,
                tenant: true
            },
        });

        res.status(201).json({ success: true, error: null });

    } catch (error: any) {
        console.log(error.message)
        res
            .status(500)
            .json({ success: false, error: "Something went wrong with server. Try again" });
    }
};

export const approveApplication = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.body;

        const application = await prisma.application.update({
            where: { id: Number(id) },
            data: { status: "Approved" }
        });

        res.status(201).json({ success: true, data: application, error: null });

    } catch (error: any) {
        console.log(error.message)
        res
            .status(500)
            .json({ success: false, error: "Something went wrong with server. Try again" });
    }
};

export const cancleApplication = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id, userType } = req.body;
        let result;
        if (userType === 'tenant') {
            result = await prisma.application.delete({
                where: { id: Number(id) }
            });
        } else {
            result = await prisma.application.update({
                where: { id: Number(id) },
                data: { status: "Denied" }
            })
        }

        res.status(201).json({ success: true, data: result, error: null });

    } catch (error: any) {
        console.log(error.message)
        res
            .status(500)
            .json({ success: false, error: "Something went wrong with server. Try again" });
    }
>>>>>>> dc674329f07e3ad51545dfaf9c7f724d1d01481a
};