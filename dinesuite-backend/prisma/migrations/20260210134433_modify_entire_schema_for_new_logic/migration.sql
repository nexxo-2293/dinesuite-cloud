/*
  Warnings:

  - You are about to drop the column `gstIncluded` on the `HotelMenuPack` table. All the data in the column will be lost.
  - You are about to drop the column `isLiquor` on the `Product` table. All the data in the column will be lost.
  - You are about to drop the column `taxGroupId` on the `Product` table. All the data in the column will be lost.
  - You are about to drop the `AreaMenuConfig` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `TaxGroup` table. If the table is not empty, all the data it contains will be lost.

*/
-- AlterEnum
ALTER TYPE "FoodType" ADD VALUE 'LIQUOR';

-- DropForeignKey
ALTER TABLE "AreaMenuConfig" DROP CONSTRAINT "AreaMenuConfig_areaId_fkey";

-- DropForeignKey
ALTER TABLE "AreaMenuConfig" DROP CONSTRAINT "AreaMenuConfig_hotelId_fkey";

-- DropForeignKey
ALTER TABLE "Product" DROP CONSTRAINT "Product_taxGroupId_fkey";

-- DropForeignKey
ALTER TABLE "TaxGroup" DROP CONSTRAINT "TaxGroup_hotelId_fkey";

-- AlterTable
ALTER TABLE "GlobalMenuItem" ALTER COLUMN "foodType" DROP DEFAULT;

-- AlterTable
ALTER TABLE "HotelMenuPack" DROP COLUMN "gstIncluded";

-- AlterTable
ALTER TABLE "Product" DROP COLUMN "isLiquor",
DROP COLUMN "taxGroupId";

-- DropTable
DROP TABLE "AreaMenuConfig";

-- DropTable
DROP TABLE "TaxGroup";

-- CreateTable
CREATE TABLE "HotelTaxConfig" (
    "id" TEXT NOT NULL,
    "hotelId" TEXT NOT NULL,
    "cgstRate" DOUBLE PRECISION NOT NULL,
    "sgstRate" DOUBLE PRECISION NOT NULL,
    "gstIncluded" BOOLEAN NOT NULL DEFAULT true,
    "vatRate" DOUBLE PRECISION NOT NULL,
    "vatIncluded" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HotelTaxConfig_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "HotelTaxConfig_hotelId_key" ON "HotelTaxConfig"("hotelId");

-- AddForeignKey
ALTER TABLE "HotelTaxConfig" ADD CONSTRAINT "HotelTaxConfig_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
