-- AlterTable
ALTER TABLE "AreaMenuPackLink" ADD COLUMN     "sortOrder" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "AreaMenuConfig" (
    "id" TEXT NOT NULL,
    "areaId" TEXT NOT NULL,
    "hotelId" TEXT NOT NULL,
    "taxType" TEXT NOT NULL DEFAULT 'GST',
    "gstRate" DOUBLE PRECISION,
    "gstIncluded" BOOLEAN NOT NULL DEFAULT true,
    "vatRate" DOUBLE PRECISION,
    "vatIncluded" BOOLEAN NOT NULL DEFAULT false,
    "serviceCharge" DOUBLE PRECISION DEFAULT 0,
    "serviceChargeIncluded" BOOLEAN NOT NULL DEFAULT false,
    "allowDiscounts" BOOLEAN NOT NULL DEFAULT true,
    "maxDiscountPercentage" DOUBLE PRECISION DEFAULT 20,
    "allowedPaymentMethods" TEXT[],
    "roundOffToNearest" INTEGER DEFAULT 0,
    "autoPrintKOT" BOOLEAN NOT NULL DEFAULT true,
    "autoPrintBill" BOOLEAN NOT NULL DEFAULT false,
    "kotPrinters" TEXT[],
    "billPrinters" TEXT[],
    "version" INTEGER NOT NULL DEFAULT 1,
    "lastModifiedBy" "SyncSource" NOT NULL DEFAULT 'CLOUD',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AreaMenuConfig_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AreaMenuConfig_hotelId_idx" ON "AreaMenuConfig"("hotelId");

-- CreateIndex
CREATE UNIQUE INDEX "AreaMenuConfig_areaId_key" ON "AreaMenuConfig"("areaId");

-- AddForeignKey
ALTER TABLE "AreaMenuConfig" ADD CONSTRAINT "AreaMenuConfig_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "Area"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AreaMenuConfig" ADD CONSTRAINT "AreaMenuConfig_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "Hotel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
