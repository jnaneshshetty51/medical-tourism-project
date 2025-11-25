-- AlterTable
ALTER TABLE "Message" ADD COLUMN "parentId" TEXT;
ALTER TABLE "Message" ADD COLUMN "attachments" TEXT;
ALTER TABLE "Message" ADD COLUMN "voiceUrl" TEXT;
ALTER TABLE "Message" ADD COLUMN "voiceDuration" INTEGER;
ALTER TABLE "Message" ADD COLUMN "videoCallLink" TEXT;
ALTER TABLE "Message" ADD COLUMN "videoCallProvider" TEXT;
ALTER TABLE "Message" ADD COLUMN "type" TEXT DEFAULT 'TEXT';
ALTER TABLE "Message" ADD COLUMN "whatsappMessageId" TEXT;
ALTER TABLE "Message" ADD COLUMN "sentViaWhatsApp" BOOLEAN DEFAULT false;
ALTER TABLE "Message" ADD COLUMN "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE INDEX "Message_parentId_idx" ON "Message"("parentId");
CREATE INDEX "Message_createdAt_idx" ON "Message"("createdAt");

