/*
  Warnings:

  - You are about to drop the column `taxInclusive` on the `MenuItem` table. All the data in the column will be lost.
  - You are about to drop the column `taxType` on the `MenuItem` table. All the data in the column will be lost.
  - You are about to drop the column `igstRate` on the `Tax` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "MenuItem" DROP COLUMN "taxInclusive",
DROP COLUMN "taxType",
ADD COLUMN     "isTaxInclusive" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Tax" DROP COLUMN "igstRate";

-- CreateIndex
CREATE INDEX "MenuCategory_hotelId_deletedAt_idx" ON "MenuCategory"("hotelId", "deletedAt");

-- CreateIndex
CREATE INDEX "MenuItem_hotelId_deletedAt_idx" ON "MenuItem"("hotelId", "deletedAt");

-- CreateIndex
CREATE INDEX "Tax_hotelId_idx" ON "Tax"("hotelId");
