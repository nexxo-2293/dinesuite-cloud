/*
  Warnings:

  - You are about to drop the column `productId` on the `OrderItem` table. All the data in the column will be lost.
  - You are about to drop the `AddonGroup` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `AddonItem` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `AreaCategoryLink` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `AreaMenuItemLink` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `AreaMenuPackLink` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `AreaProductLink` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Category` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `GlobalAddonGroup` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `GlobalAddonItem` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `GlobalMenuCategory` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `GlobalMenuItem` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `GlobalMenuPack` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `GlobalProductVariant` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `HotelMenuPack` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `HotelMenuPackItem` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `HotelTaxConfig` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `MenuPackCategoryLink` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Product` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ProductPriceOverride` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ProductVariant` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[hotelId,orderNumber]` on the table `Order` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `menuItemId` to the `OrderItem` table without a default value. This is not possible if the table is not empty.
  - Added the required column `hotelId` to the `Payment` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "AddonGroup" DROP CONSTRAINT "AddonGroup_productId_fkey";

-- DropForeignKey
ALTER TABLE "AddonItem" DROP CONSTRAINT "AddonItem_addonGroupId_fkey";

-- DropForeignKey
ALTER TABLE "AreaCategoryLink" DROP CONSTRAINT "AreaCategoryLink_areaId_fkey";

-- DropForeignKey
ALTER TABLE "AreaCategoryLink" DROP CONSTRAINT "AreaCategoryLink_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "AreaMenuItemLink" DROP CONSTRAINT "AreaMenuItemLink_areaId_fkey";

-- DropForeignKey
ALTER TABLE "AreaMenuItemLink" DROP CONSTRAINT "AreaMenuItemLink_productId_fkey";

-- DropForeignKey
ALTER TABLE "AreaMenuPackLink" DROP CONSTRAINT "AreaMenuPackLink_areaId_fkey";

-- DropForeignKey
ALTER TABLE "AreaMenuPackLink" DROP CONSTRAINT "AreaMenuPackLink_hotelMenuPackId_fkey";

-- DropForeignKey
ALTER TABLE "AreaProductLink" DROP CONSTRAINT "AreaProductLink_areaId_fkey";

-- DropForeignKey
ALTER TABLE "AreaProductLink" DROP CONSTRAINT "AreaProductLink_productId_fkey";

-- DropForeignKey
ALTER TABLE "Category" DROP CONSTRAINT "Category_hotelId_fkey";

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

-- DropForeignKey
ALTER TABLE "HotelMenuPack" DROP CONSTRAINT "HotelMenuPack_hotelId_fkey";

-- DropForeignKey
ALTER TABLE "HotelMenuPackItem" DROP CONSTRAINT "HotelMenuPackItem_hotelMenuPackId_fkey";

-- DropForeignKey
ALTER TABLE "HotelMenuPackItem" DROP CONSTRAINT "HotelMenuPackItem_productId_fkey";

-- DropForeignKey
ALTER TABLE "HotelTaxConfig" DROP CONSTRAINT "HotelTaxConfig_hotelId_fkey";

-- DropForeignKey
ALTER TABLE "MenuPackCategoryLink" DROP CONSTRAINT "MenuPackCategoryLink_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "MenuPackCategoryLink" DROP CONSTRAINT "MenuPackCategoryLink_packId_fkey";

-- DropForeignKey
ALTER TABLE "OrderItem" DROP CONSTRAINT "OrderItem_orderId_fkey";

-- DropForeignKey
ALTER TABLE "OrderItem" DROP CONSTRAINT "OrderItem_productId_fkey";

-- DropForeignKey
ALTER TABLE "Payment" DROP CONSTRAINT "Payment_orderId_fkey";

-- DropForeignKey
ALTER TABLE "Product" DROP CONSTRAINT "Product_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "Product" DROP CONSTRAINT "Product_hotelId_fkey";

-- DropForeignKey
ALTER TABLE "ProductPriceOverride" DROP CONSTRAINT "ProductPriceOverride_areaId_fkey";

-- DropForeignKey
ALTER TABLE "ProductPriceOverride" DROP CONSTRAINT "ProductPriceOverride_productId_fkey";

-- DropForeignKey
ALTER TABLE "ProductVariant" DROP CONSTRAINT "ProductVariant_productId_fkey";

-- AlterTable
ALTER TABLE "OrderItem" DROP COLUMN "productId",
ADD COLUMN     "menuItemId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "hotelId" TEXT NOT NULL;

-- DropTable
DROP TABLE "AddonGroup";

-- DropTable
DROP TABLE "AddonItem";

-- DropTable
DROP TABLE "AreaCategoryLink";

-- DropTable
DROP TABLE "AreaMenuItemLink";

-- DropTable
DROP TABLE "AreaMenuPackLink";

-- DropTable
DROP TABLE "AreaProductLink";

-- DropTable
DROP TABLE "Category";

-- DropTable
DROP TABLE "GlobalAddonGroup";

-- DropTable
DROP TABLE "GlobalAddonItem";

-- DropTable
DROP TABLE "GlobalMenuCategory";

-- DropTable
DROP TABLE "GlobalMenuItem";

-- DropTable
DROP TABLE "GlobalMenuPack";

-- DropTable
DROP TABLE "GlobalProductVariant";

-- DropTable
DROP TABLE "HotelMenuPack";

-- DropTable
DROP TABLE "HotelMenuPackItem";

-- DropTable
DROP TABLE "HotelTaxConfig";

-- DropTable
DROP TABLE "MenuPackCategoryLink";

-- DropTable
DROP TABLE "Product";

-- DropTable
DROP TABLE "ProductPriceOverride";

-- DropTable
DROP TABLE "ProductVariant";

-- CreateTable
CREATE TABLE "MenuCategory" (
    "id" TEXT NOT NULL,
    "hotelId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "parentId" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "version" INTEGER NOT NULL DEFAULT 1,
    "lastModifiedBy" "SyncSource" NOT NULL DEFAULT 'CLOUD',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "MenuCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MenuItem" (
    "id" TEXT NOT NULL,
    "hotelId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "imageUrl" TEXT,
    "foodType" "FoodType" NOT NULL,
    "basePrice" DOUBLE PRECISION NOT NULL,
    "isAvailable" BOOLEAN NOT NULL DEFAULT true,
    "shortCode" TEXT,
    "itemCode" TEXT,
    "taxType" "TaxType" NOT NULL DEFAULT 'GST',
    "taxInclusive" BOOLEAN NOT NULL DEFAULT false,
    "version" INTEGER NOT NULL DEFAULT 1,
    "lastModifiedBy" "SyncSource" NOT NULL DEFAULT 'CLOUD',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "MenuItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OptionGroup" (
    "id" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "minSelect" INTEGER NOT NULL,
    "maxSelect" INTEGER NOT NULL,
    "isRequired" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "version" INTEGER NOT NULL DEFAULT 1,
    "lastModifiedBy" "SyncSource" NOT NULL DEFAULT 'CLOUD',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "OptionGroup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Option" (
    "id" TEXT NOT NULL,
    "optionGroupId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Option_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NestedOptionGroup" (
    "id" TEXT NOT NULL,
    "parentOptionId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "minSelect" INTEGER NOT NULL,
    "maxSelect" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NestedOptionGroup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NestedOption" (
    "id" TEXT NOT NULL,
    "nestedOptionGroupId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "NestedOption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Charge" (
    "id" TEXT NOT NULL,
    "hotelId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "isPercent" BOOLEAN NOT NULL DEFAULT false,
    "applyToOrder" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Charge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tax" (
    "id" TEXT NOT NULL,
    "hotelId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "taxType" "TaxType" NOT NULL,
    "cgstRate" DOUBLE PRECISION,
    "sgstRate" DOUBLE PRECISION,
    "igstRate" DOUBLE PRECISION,
    "vatRate" DOUBLE PRECISION,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Tax_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MenuItemTax" (
    "id" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "taxId" TEXT NOT NULL,

    CONSTRAINT "MenuItemTax_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MenuCategory_hotelId_parentId_name_key" ON "MenuCategory"("hotelId", "parentId", "name");

-- CreateIndex
CREATE INDEX "MenuItem_hotelId_categoryId_idx" ON "MenuItem"("hotelId", "categoryId");

-- CreateIndex
CREATE INDEX "MenuItem_hotelId_isAvailable_idx" ON "MenuItem"("hotelId", "isAvailable");

-- CreateIndex
CREATE UNIQUE INDEX "Option_optionGroupId_name_key" ON "Option"("optionGroupId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "MenuItemTax_itemId_taxId_key" ON "MenuItemTax"("itemId", "taxId");

-- CreateIndex
CREATE INDEX "Customer_hotelId_idx" ON "Customer"("hotelId");

-- CreateIndex
CREATE INDEX "Employee_hotelId_idx" ON "Employee"("hotelId");

-- CreateIndex
CREATE INDEX "Order_hotelId_createdAt_idx" ON "Order"("hotelId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Order_hotelId_orderNumber_key" ON "Order"("hotelId", "orderNumber");

-- CreateIndex
CREATE INDEX "OrderItem_orderId_idx" ON "OrderItem"("orderId");

-- CreateIndex
CREATE INDEX "OrderItem_menuItemId_idx" ON "OrderItem"("menuItemId");

-- CreateIndex
CREATE INDEX "Payment_hotelId_createdAt_idx" ON "Payment"("hotelId", "createdAt");

-- AddForeignKey
ALTER TABLE "MenuCategory" ADD CONSTRAINT "MenuCategory_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MenuCategory" ADD CONSTRAINT "MenuCategory_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "MenuCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MenuItem" ADD CONSTRAINT "MenuItem_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MenuItem" ADD CONSTRAINT "MenuItem_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "MenuCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OptionGroup" ADD CONSTRAINT "OptionGroup_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "MenuItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Option" ADD CONSTRAINT "Option_optionGroupId_fkey" FOREIGN KEY ("optionGroupId") REFERENCES "OptionGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NestedOptionGroup" ADD CONSTRAINT "NestedOptionGroup_parentOptionId_fkey" FOREIGN KEY ("parentOptionId") REFERENCES "Option"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NestedOption" ADD CONSTRAINT "NestedOption_nestedOptionGroupId_fkey" FOREIGN KEY ("nestedOptionGroupId") REFERENCES "NestedOptionGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Charge" ADD CONSTRAINT "Charge_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tax" ADD CONSTRAINT "Tax_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MenuItemTax" ADD CONSTRAINT "MenuItemTax_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "MenuItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MenuItemTax" ADD CONSTRAINT "MenuItemTax_taxId_fkey" FOREIGN KEY ("taxId") REFERENCES "Tax"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_menuItemId_fkey" FOREIGN KEY ("menuItemId") REFERENCES "MenuItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
