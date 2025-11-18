-- CreateTable
CREATE TABLE "CurriculumPlan" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "targetAudience" TEXT NOT NULL,
    "durationMinutes" INTEGER NOT NULL,
    "goal" TEXT NOT NULL,
    "prohibitedTopics" TEXT,
    "tone" TEXT,
    "outline" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CurriculumPlan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CurriculumPlan_createdAt_idx" ON "CurriculumPlan"("createdAt");
