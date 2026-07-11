-- AlterTable
ALTER TABLE "Employee" ADD COLUMN     "registrationNumber" TEXT,
ADD COLUMN     "shift" TEXT,
ADD COLUMN     "supervisor" TEXT,
ADD COLUMN     "team" TEXT,
ADD COLUMN     "unit" TEXT;

-- AlterTable
ALTER TABLE "Question" ADD COLUMN     "alternatives" JSONB,
ADD COLUMN     "automaticActions" JSONB,
ADD COLUMN     "channel" TEXT NOT NULL DEFAULT 'WHATSAPP',
ADD COLUMN     "classification" TEXT NOT NULL DEFAULT 'ROUTINE',
ADD COLUMN     "lastSentAt" TIMESTAMP(3),
ADD COLUMN     "nextSentAt" TIMESTAMP(3),
ADD COLUMN     "normativeReference" TEXT,
ADD COLUMN     "priority" "Priority" NOT NULL DEFAULT 'LOW',
ADD COLUMN     "requiresEvidence" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "responseDeadline" JSONB,
ADD COLUMN     "responseType" TEXT NOT NULL DEFAULT 'YES_NO',
ADD COLUMN     "schedule" JSONB,
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'ACTIVE',
ADD COLUMN     "target" JSONB,
ADD COLUMN     "targetMode" TEXT NOT NULL DEFAULT 'COLLECTIVE';

-- CreateIndex
CREATE INDEX "Employee_registrationNumber_idx" ON "Employee"("registrationNumber");

-- CreateIndex
CREATE INDEX "Employee_department_idx" ON "Employee"("department");

-- CreateIndex
CREATE INDEX "Employee_unit_idx" ON "Employee"("unit");

-- CreateIndex
CREATE INDEX "Employee_team_idx" ON "Employee"("team");

-- CreateIndex
CREATE INDEX "Question_companyId_status_idx" ON "Question"("companyId", "status");

-- CreateIndex
CREATE INDEX "Question_companyId_targetMode_idx" ON "Question"("companyId", "targetMode");
