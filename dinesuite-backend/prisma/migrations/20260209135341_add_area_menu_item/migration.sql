/*
  Warnings:

  - You are about to drop the column `gstIncluded` on the `AreaMenuConfig` table. All the data in the column will be lost.
  - You are about to drop the column `gstRate` on the `AreaMenuConfig` table. All the data in the column will be lost.
  - You are about to drop the column `vatIncluded` on the `AreaMenuConfig` table. All the data in the column will be lost.
  - The `taxType` column on the `AreaMenuConfig` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - You are about to drop the column `gstIncluded` on the `Product` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "AreaMenuConfig" DROP COLUMN "gstIncluded",
DROP COLUMN "gstRate",
DROP COLUMN "vatIncluded",
ADD COLUMN     "isTaxIncluded" BOOLEAN NOT NULL DEFAULT true,
DROP COLUMN "taxType",
ADD COLUMN     "taxType" "TaxType" NOT NULL DEFAULT 'GST';

-- AlterTable
ALTER TABLE "Product" DROP COLUMN "gstIncluded";

-- CreateTable
CREATE TABLE "AreaMenuItemLink" (
    "id" TEXT NOT NULL,
    "areaId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "AreaMenuItemLink_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AreaMenuItemLink_areaId_productId_key" ON "AreaMenuItemLink"("areaId", "productId");

-- AddForeignKey
ALTER TABLE "AreaMenuItemLink" ADD CONSTRAINT "AreaMenuItemLink_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "Area"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AreaMenuItemLink" ADD CONSTRAINT "AreaMenuItemLink_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
