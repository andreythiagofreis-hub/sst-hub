-- CreateEnum
CREATE TYPE "WhatsAppExternalStatus" AS ENUM ('QUEUED', 'SENT', 'DELIVERED', 'READ', 'FAILED', 'RECEIVED');

-- CreateEnum
CREATE TYPE "WebhookEventStatus" AS ENUM ('RECEIVED', 'PROCESSED', 'IGNORED', 'FAILED');

-- AlterTable
ALTER TABLE "Company" ADD COLUMN     "whatsappPhoneNumberId" TEXT;

-- AlterTable
ALTER TABLE "Employee" ADD COLUMN     "phoneNormalized" TEXT;

-- AlterTable
ALTER TABLE "Message" ADD COLUMN     "deliveredAt" TIMESTAMP(3),
ADD COLUMN     "externalMessageId" TEXT,
ADD COLUMN     "externalStatus" "WhatsAppExternalStatus",
ADD COLUMN     "failedAt" TIMESTAMP(3),
ADD COLUMN     "provider" TEXT,
ADD COLUMN     "providerError" TEXT,
ADD COLUMN     "readAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "MessageDelivery" ADD COLUMN     "externalMessageId" TEXT,
ADD COLUMN     "externalStatus" "WhatsAppExternalStatus",
ADD COLUMN     "failedAt" TIMESTAMP(3),
ADD COLUMN     "provider" TEXT,
ADD COLUMN     "providerError" TEXT;

-- CreateTable
CREATE TABLE "WhatsAppWebhookEvent" (
    "id" TEXT NOT NULL,
    "companyId" TEXT,
    "provider" TEXT NOT NULL DEFAULT 'META',
    "externalEventId" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "fromPhone" TEXT,
    "fromPhoneNormalized" TEXT,
    "externalMessageId" TEXT,
    "status" "WebhookEventStatus" NOT NULL DEFAULT 'RECEIVED',
    "safeSummary" TEXT,
    "processedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WhatsAppWebhookEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "WhatsAppWebhookEvent_externalEventId_key" ON "WhatsAppWebhookEvent"("externalEventId");

-- CreateIndex
CREATE INDEX "WhatsAppWebhookEvent_companyId_idx" ON "WhatsAppWebhookEvent"("companyId");

-- CreateIndex
CREATE INDEX "WhatsAppWebhookEvent_eventType_idx" ON "WhatsAppWebhookEvent"("eventType");

-- CreateIndex
CREATE INDEX "WhatsAppWebhookEvent_externalMessageId_idx" ON "WhatsAppWebhookEvent"("externalMessageId");

-- CreateIndex
CREATE INDEX "WhatsAppWebhookEvent_fromPhoneNormalized_idx" ON "WhatsAppWebhookEvent"("fromPhoneNormalized");

-- CreateIndex
CREATE INDEX "WhatsAppWebhookEvent_status_idx" ON "WhatsAppWebhookEvent"("status");

-- CreateIndex
CREATE INDEX "WhatsAppWebhookEvent_createdAt_idx" ON "WhatsAppWebhookEvent"("createdAt");

-- CreateIndex
CREATE INDEX "Company_whatsappPhoneNumberId_idx" ON "Company"("whatsappPhoneNumberId");

-- CreateIndex
CREATE INDEX "Employee_phoneNormalized_idx" ON "Employee"("phoneNormalized");

-- CreateIndex
CREATE INDEX "Message_provider_idx" ON "Message"("provider");

-- CreateIndex
CREATE INDEX "Message_externalMessageId_idx" ON "Message"("externalMessageId");

-- CreateIndex
CREATE INDEX "Message_externalStatus_idx" ON "Message"("externalStatus");

-- CreateIndex
CREATE INDEX "MessageDelivery_provider_idx" ON "MessageDelivery"("provider");

-- CreateIndex
CREATE INDEX "MessageDelivery_externalMessageId_idx" ON "MessageDelivery"("externalMessageId");

-- CreateIndex
CREATE INDEX "MessageDelivery_externalStatus_idx" ON "MessageDelivery"("externalStatus");

-- AddForeignKey
ALTER TABLE "WhatsAppWebhookEvent" ADD CONSTRAINT "WhatsAppWebhookEvent_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE SET NULL ON UPDATE CASCADE;
