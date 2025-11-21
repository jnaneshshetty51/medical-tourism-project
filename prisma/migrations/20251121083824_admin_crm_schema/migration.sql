-- AlterTable
ALTER TABLE "BlogPost" ADD COLUMN "seoDesc" TEXT;
ALTER TABLE "BlogPost" ADD COLUMN "seoTitle" TEXT;
ALTER TABLE "BlogPost" ADD COLUMN "tags" TEXT;

-- AlterTable
ALTER TABLE "Case" ADD COLUMN "internalNotes" TEXT;
ALTER TABLE "Case" ADD COLUMN "source" TEXT;

-- AlterTable
ALTER TABLE "Destination" ADD COLUMN "connectivity" TEXT;
ALTER TABLE "Destination" ADD COLUMN "environment" TEXT;
ALTER TABLE "Destination" ADD COLUMN "keyHospitals" TEXT;
ALTER TABLE "Destination" ADD COLUMN "medicalStrengths" TEXT;
ALTER TABLE "Destination" ADD COLUMN "popularTreatments" TEXT;
ALTER TABLE "Destination" ADD COLUMN "seoDesc" TEXT;
ALTER TABLE "Destination" ADD COLUMN "seoTitle" TEXT;
ALTER TABLE "Destination" ADD COLUMN "stayOptions" TEXT;

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN "label" TEXT;
ALTER TABLE "Payment" ADD COLUMN "type" TEXT;

-- AlterTable
ALTER TABLE "Quote" ADD COLUMN "notes" TEXT;

-- AlterTable
ALTER TABLE "Treatment" ADD COLUMN "costs" TEXT;
ALTER TABLE "Treatment" ADD COLUMN "popularCities" TEXT;
ALTER TABLE "Treatment" ADD COLUMN "recovery" TEXT;
ALTER TABLE "Treatment" ADD COLUMN "seoDesc" TEXT;
ALTER TABLE "Treatment" ADD COLUMN "seoTitle" TEXT;
ALTER TABLE "Treatment" ADD COLUMN "stayInfo" TEXT;
ALTER TABLE "Treatment" ADD COLUMN "whyIndia" TEXT;

-- CreateTable
CREATE TABLE "CaseTask" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "caseId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "assignedToId" TEXT,
    "dueDate" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "CaseTask_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CaseTask_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "StaticPage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT,
    "seoTitle" TEXT,
    "seoDesc" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_FAQ" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "category" TEXT,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "showOnHome" BOOLEAN NOT NULL DEFAULT false,
    "showOnFaq" BOOLEAN NOT NULL DEFAULT true,
    "treatmentId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FAQ_treatmentId_fkey" FOREIGN KEY ("treatmentId") REFERENCES "Treatment" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_FAQ" ("answer", "category", "createdAt", "id", "question", "treatmentId") SELECT "answer", "category", "createdAt", "id", "question", "treatmentId" FROM "FAQ";
DROP TABLE "FAQ";
ALTER TABLE "new_FAQ" RENAME TO "FAQ";
CREATE TABLE "new_Hospital" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT,
    "city" TEXT NOT NULL,
    "tagline" TEXT,
    "overview" TEXT,
    "accreditations" TEXT,
    "bedCount" INTEGER,
    "specialties" TEXT,
    "flagshipTreatments" TEXT,
    "suitableFor" TEXT,
    "airportInfo" TEXT,
    "internalContact" TEXT,
    "websiteUrl" TEXT,
    "gallery" TEXT,
    "isPartner" BOOLEAN NOT NULL DEFAULT false,
    "destinationId" TEXT,
    "heroImage" TEXT,
    "logo" TEXT,
    "seoTitle" TEXT,
    "seoDesc" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Hospital_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "Destination" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Hospital" ("city", "createdAt", "destinationId", "heroImage", "id", "logo", "name", "overview", "slug", "tagline", "updatedAt") SELECT "city", "createdAt", "destinationId", "heroImage", "id", "logo", "name", "overview", "slug", "tagline", "updatedAt" FROM "Hospital";
DROP TABLE "Hospital";
ALTER TABLE "new_Hospital" RENAME TO "Hospital";
CREATE UNIQUE INDEX "Hospital_slug_key" ON "Hospital"("slug");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "StaticPage_slug_key" ON "StaticPage"("slug");
