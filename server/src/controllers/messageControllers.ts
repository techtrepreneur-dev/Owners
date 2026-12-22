import type { Request, Response } from "express";
import type { Prisma } from "@prisma/client";

import { createError, prisma, type Tx } from "../utils.js";
import { sendMessageValidation, conversationValidation, markMessageReadValidation } from "../validations.js";

type ConversationParty = {
    id: number;
    role: "manager" | "tenant";
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
};

async function getConversationParties(tx: Tx, applicationId: number) {
    const application = await tx.application.findUnique({
        where: { id: applicationId },
        include: {
            property: { select: { managerId: true } },
            tenant: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
        },
    });
    if (!application) throw createError(404, "Application not found");

    const manager = await tx.manager.findUnique({
        where: { id: application.property.managerId },
        select: { id: true, firstName: true, lastName: true, email: true, phone: true },
    });
    if (!manager) throw createError(404, "Manager not found");

    return {
        manager: { ...manager, role: "manager" as const },
        tenant: { ...application.tenant, role: "tenant" as const },
    };
}

function isParty(userId: number, userRole: "manager" | "tenant", parties: { manager: ConversationParty; tenant: ConversationParty }) {
    return (userRole === "manager" && parties.manager.id === userId) ||
           (userRole === "tenant" && parties.tenant.id === userId);
}

export const sendMessage = async (req: Request, res: Response) => {
    const { receiverId, receiverRole, content, applicationId } = sendMessageValidation.parse(req.body);

    const senderId = req.userId;
    const senderRole = req.role;

    const parties = await getConversationParties(prisma, applicationId);

    const application = await prisma.application.findUnique({
        where: { id: applicationId },
        select: { status: true },
    });
    if (!application || application.status !== "Approved") {
        res.status(403).json({ success: false, error: "Messaging is only available once the application is approved" });
        return;
    }

    if (!isParty(senderId, senderRole, parties)) {
        res.status(403).json({ success: false, error: "You are not part of this conversation" });
        return;
    }

    const isReceiverParty =
        (receiverRole === "manager" && parties.manager.id === receiverId) ||
        (receiverRole === "tenant" && parties.tenant.id === receiverId);
    if (!isReceiverParty) {
        res.status(403).json({ success: false, error: "Invalid receiver for this conversation" });
        return;
    }
    if (senderId === receiverId && senderRole === receiverRole) {
        res.status(400).json({ success: false, error: "Cannot message yourself" });
        return;
    }

    const message = await prisma.message.create({
        data: { senderId, senderRole, receiverId, receiverRole, content, applicationId },
        select: {
            id: true, senderId: true, senderRole: true, receiverId: true,
            receiverRole: true, content: true, isRead: true, createdAt: true, applicationId: true,
        },
    });

    res.status(201).json({ success: true, data: message, error: null });
};

export const getConversation = async (req: Request, res: Response) => {
    const { applicationId } = conversationValidation.parse(req.params);

    const senderId = req.userId;
    const senderRole = req.role;

    const parties = await getConversationParties(prisma, applicationId);
    if (!isParty(senderId, senderRole, parties)) {
        res.status(403).json({ success: false, error: "You are not part of this conversation" });
        return;
    }

    const other = senderRole === "manager" ? parties.tenant : parties.manager;
    await prisma.message.updateMany({
        where: {
            applicationId,
            receiverId: senderId,
            receiverRole: senderRole,
            senderId: other.id,
            senderRole: other.role,
            isRead: false,
        },
        data: { isRead: true },
    });

    const messages = await prisma.message.findMany({
        where: { applicationId },
        orderBy: { createdAt: "asc" },
        select: {
            id: true, senderId: true, senderRole: true, receiverId: true,
            receiverRole: true, content: true, isRead: true, createdAt: true,
        },
    });

    // Build conversation metadata (works even with zero messages)
    const application = await prisma.application.findUnique({
        where: { id: applicationId },
        select: {
            id: true,
            propertyId: true,
            property: { select: { id: true, name: true, managerId: true } },
            tenant: { select: { id: true, firstName: true, lastName: true } },
        },
    });

    const manager = await prisma.manager.findUnique({
        where: { id: application!.property.managerId },
        select: { id: true, firstName: true, lastName: true },
    });

    const conversationMeta = {
        applicationId: application!.id,
        propertyId: application!.propertyId,
        propertyName: application!.property.name,
        otherParty: senderRole === "manager"
            ? { id: application!.tenant.id, role: "tenant" as const, firstName: application!.tenant.firstName, lastName: application!.tenant.lastName }
            : { id: manager!.id, role: "manager" as const, firstName: manager!.firstName, lastName: manager!.lastName },
    };

    res.status(200).json({ success: true, data: messages, conversation: conversationMeta, error: null });
};

export const getConversations = async (req: Request, res: Response) => {
    const userId = req.userId;
    const userRole = req.role;

    const messages = await prisma.message.findMany({
        where: {
            OR: [
                { senderId: userId, senderRole: userRole },
                { receiverId: userId, receiverRole: userRole },
            ],
        },
        include: {
            application: {
                include: {
                    property: { select: { id: true, name: true, managerId: true } },
                    tenant: { select: { id: true, firstName: true, lastName: true } },
                },
            },
        },
        orderBy: { createdAt: "desc" },
    });

    const byApp = new Map<number, {
        applicationId: number;
        propertyId: number;
        propertyName: string;
        otherParty: { id: number; role: "manager" | "tenant"; firstName: string; lastName: string };
        lastMessage: { content: string; createdAt: Date; isRead: boolean; senderRole: "manager" | "tenant" };
        unreadCount: number;
    }>();

    for (const m of messages) {
        const app = m.application!;
        const isManager = userRole === "manager";
        const otherParty = isManager
            ? { id: app.tenant.id, role: "tenant" as const, firstName: app.tenant.firstName, lastName: app.tenant.lastName }
            : { id: app.property.managerId, role: "manager" as const, firstName: "", lastName: "" };

        const existing = byApp.get(app.id);
        const msg = {
            content: m.content,
            createdAt: m.createdAt,
            isRead: m.isRead,
            senderRole: m.senderRole as "manager" | "tenant",
        };

        if (!existing || m.createdAt > existing.lastMessage.createdAt) {
            byApp.set(app.id, {
                applicationId: app.id,
                propertyId: app.property.id,
                propertyName: app.property.name,
                otherParty,
                lastMessage: msg,
                unreadCount: 0,
            });
        }

        if (m.receiverId === userId && m.receiverRole === userRole && !m.isRead) {
            const entry = byApp.get(app.id);
            if (entry) entry.unreadCount += 1;
        }
    }

    const result = Array.from(byApp.values()).sort(
        (a, b) => b.lastMessage.createdAt.getTime() - a.lastMessage.createdAt.getTime(),
    );

    if (userRole === "tenant") {
        const managerIds = [...new Set(result.map(r => r.otherParty.id))];
        const managers = await prisma.manager.findMany({
            where: { id: { in: managerIds } },
            select: { id: true, firstName: true, lastName: true },
        });
        const managerMap = new Map(managers.map(m => [m.id, { firstName: m.firstName, lastName: m.lastName }]));
        for (const r of result) {
            const name = managerMap.get(r.otherParty.id);
            if (name) { r.otherParty.firstName = name.firstName; r.otherParty.lastName = name.lastName; }
        }
    }

    res.status(200).json({ success: true, data: result, error: null });
};

export const markMessageAsRead = async (req: Request, res: Response) => {
    const { messageId } = markMessageReadValidation.parse(req.params);

    const userId = req.userId;
    const userRole = req.role;

    const message = await prisma.message.findUnique({ where: { id: messageId } });
    if (!message) {
        res.status(404).json({ success: false, error: "Message not found" });
        return;
    }
    if (message.receiverId !== userId || message.receiverRole !== userRole) {
        res.status(403).json({ success: false, error: "Not your message to mark" });
        return;
    }

    await prisma.message.update({ where: { id: messageId }, data: { isRead: true } });
    res.status(200).json({ success: true, error: null });
};