-- CreateMessage
CREATE TABLE "Message" (
    id SERIAL PRIMARY KEY,
    "senderId" INTEGER NOT NULL,
    "senderRole" TEXT NOT NULL,
    "receiverId" INTEGER NOT NULL,
    "receiverRole" TEXT NOT NULL,
    content TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "applicationId" INTEGER NOT NULL,

    CONSTRAINT "Message_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "Application"(id) ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Message_applicationId_idx" ON "Message"("applicationId");
CREATE INDEX "Message_senderId_senderRole_idx" ON "Message"("senderId", "senderRole");
CREATE INDEX "Message_receiverId_receiverRole_idx" ON "Message"("receiverId", "receiverRole");