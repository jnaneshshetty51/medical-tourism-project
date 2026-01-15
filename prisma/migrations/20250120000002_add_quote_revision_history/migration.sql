-- CreateTable
CREATE TABLE "QuoteRevision" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "quoteId" TEXT NOT NULL,
    "versionNumber" INTEGER NOT NULL,
    "changedBy" TEXT NOT NULL,
    "changedByRole" TEXT NOT NULL,
    "changeReason" TEXT,
    "procedureName" TEXT NOT NULL,
    "costMin" REAL NOT NULL,
    "costMax" REAL NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "hospitalStayDays" INTEGER,
    "totalStayDays" INTEGER,
    "roomType" TEXT,
    "inclusions" TEXT,
    "exclusions" TEXT,
    "notes" TEXT,
    "costBreakdown" TEXT,
    "validUntil" DATETIME,
    "termsAndConditions" TEXT,
    "status" TEXT NOT NULL,
    "changes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "QuoteRevision_quoteId_fkey" FOREIGN KEY ("quoteId") REFERENCES "Quote" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "QuoteRevision_quoteId_idx" ON "QuoteRevision"("quoteId");

-- CreateIndex
CREATE INDEX "QuoteRevision_quoteId_versionNumber_idx" ON "QuoteRevision"("quoteId", "versionNumber");

-- CreateIndex
CREATE INDEX "QuoteRevision_createdAt_idx" ON "QuoteRevision"("createdAt");
