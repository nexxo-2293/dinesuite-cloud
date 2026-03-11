/*
  Warnings:

  - You are about to drop the column `maxAddonsAllowed` on the `Product` table. All the data in the column will be lost.
  - You are about to drop the `MenuPackItemLink` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "MenuPackItemLink" DROP CONSTRAINT "MenuPackItemLink_packId_fkey";

-- DropForeignKey
ALTER TABLE "MenuPackItemLink" DROP CONSTRAINT "MenuPackItemLink_productId_fkey";

-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "Product" DROP COLUMN "maxAddonsAllowed";

-- DropTable
DROP TABLE "MenuPackItemLink";

-- CreateTable
CREATE TABLE "HotelMenuPackItem" (
    "id" TEXT NOT NULL,
    "hotelMenuPackId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HotelMenuPackItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "HotelMenuPackItem_hotelMenuPackId_productId_key" ON "HotelMenuPackItem"("hotelMenuPackId", "productId");

-- AddForeignKey
ALTER TABLE "HotelMenuPackItem" ADD CONSTRAINT "HotelMenuPackItem_hotelMenuPackId_fkey" FOREIGN KEY ("hotelMenuPackId") REFERENCES "HotelMenuPack"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HotelMenuPackItem" ADD CONSTRAINT "HotelMenuPackItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
