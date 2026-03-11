-- DropForeignKey
ALTER TABLE "GlobalMenuCategory" DROP CONSTRAINT "GlobalMenuCategory_packId_fkey";

-- AlterTable
ALTER TABLE "GlobalMenuCategory" ALTER COLUMN "packId" DROP NOT NULL;

-- CreateTable
CREATE TABLE "GlobalProductVariant" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "GlobalProductVariant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GlobalAddonGroup" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "minAllowed" INTEGER NOT NULL DEFAULT 0,
    "maxAllowed" INTEGER NOT NULL,
    "required" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "GlobalAddonGroup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GlobalAddonItem" (
    "id" TEXT NOT NULL,
    "addonGroupId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "GlobalAddonItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "GlobalProductVariant_productId_name_key" ON "GlobalProductVariant"("productId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "GlobalAddonItem_addonGroupId_name_key" ON "GlobalAddonItem"("addonGroupId", "name");

-- AddForeignKey
ALTER TABLE "GlobalMenuCategory" ADD CONSTRAINT "GlobalMenuCategory_packId_fkey" FOREIGN KEY ("packId") REFERENCES "GlobalMenuPack"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GlobalProductVariant" ADD CONSTRAINT "GlobalProductVariant_productId_fkey" FOREIGN KEY ("productId") REFERENCES "GlobalMenuItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GlobalAddonGroup" ADD CONSTRAINT "GlobalAddonGroup_productId_fkey" FOREIGN KEY ("productId") REFERENCES "GlobalMenuItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GlobalAddonItem" ADD CONSTRAINT "GlobalAddonItem_addonGroupId_fkey" FOREIGN KEY ("addonGroupId") REFERENCES "GlobalAddonGroup"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
