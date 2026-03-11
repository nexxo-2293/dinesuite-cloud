/*
  Warnings:

  - You are about to drop the column `foodType` on the `GlobalMenuItem` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[packId,name]` on the table `GlobalMenuCategory` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[categoryId,name]` on the table `GlobalMenuItem` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `updatedAt` to the `GlobalMenuCategory` table without a default value. This is not possible if the table is not empty.
  - Made the column `packId` on table `GlobalMenuCategory` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `updatedAt` to the `GlobalMenuItem` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "GlobalAddonGroup" DROP CONSTRAINT "GlobalAddonGroup_productId_fkey";

-- DropForeignKey
ALTER TABLE "GlobalAddonItem" DROP CONSTRAINT "GlobalAddonItem_addonGroupId_fkey";

-- DropForeignKey
ALTER TABLE "GlobalMenuCategory" DROP CONSTRAINT "GlobalMenuCategory_packId_fkey";

-- DropForeignKey
ALTER TABLE "GlobalMenuItem" DROP CONSTRAINT "GlobalMenuItem_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "GlobalProductVariant" DROP CONSTRAINT "GlobalProductVariant_productId_fkey";

-- AlterTable
ALTER TABLE "GlobalAddonGroup" ALTER COLUMN "maxAllowed" SET DEFAULT 0;

/* ================================
   GLOBAL MENU CATEGORY FIX
================================ */

-- 1. Add new columns SAFELY
ALTER TABLE "GlobalMenuCategory"
ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- 2. Create legacy fallback pack (only once)
INSERT INTO "GlobalMenuPack" ("id", "name", "createdAt")
VALUES ('__LEGACY_PACK__', 'Legacy Imported Pack', CURRENT_TIMESTAMP)
ON CONFLICT DO NOTHING;

-- 3. Backfill orphan categories
UPDATE "GlobalMenuCategory"
SET "packId" = '__LEGACY_PACK__'
WHERE "packId" IS NULL;

-- 4. NOW enforce NOT NULL
ALTER TABLE "GlobalMenuCategory"
ALTER COLUMN "packId" SET NOT NULL;


/* ================================
   GLOBAL MENU ITEM FIX
================================ */

-- 5. Adjust item table safely
ALTER TABLE "GlobalMenuItem"
DROP COLUMN IF EXISTS "foodType",
ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "isVeg" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE UNIQUE INDEX "GlobalMenuCategory_packId_name_key" ON "GlobalMenuCategory"("packId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "GlobalMenuItem_categoryId_name_key" ON "GlobalMenuItem"("categoryId", "name");

-- AddForeignKey
ALTER TABLE "GlobalMenuCategory" ADD CONSTRAINT "GlobalMenuCategory_packId_fkey" FOREIGN KEY ("packId") REFERENCES "GlobalMenuPack"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GlobalMenuItem" ADD CONSTRAINT "GlobalMenuItem_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "GlobalMenuCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GlobalProductVariant" ADD CONSTRAINT "GlobalProductVariant_productId_fkey" FOREIGN KEY ("productId") REFERENCES "GlobalMenuItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GlobalAddonGroup" ADD CONSTRAINT "GlobalAddonGroup_productId_fkey" FOREIGN KEY ("productId") REFERENCES "GlobalMenuItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GlobalAddonItem" ADD CONSTRAINT "GlobalAddonItem_addonGroupId_fkey" FOREIGN KEY ("addonGroupId") REFERENCES "GlobalAddonGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;
