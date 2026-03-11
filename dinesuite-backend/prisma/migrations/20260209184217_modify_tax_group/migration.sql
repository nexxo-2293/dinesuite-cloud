-- AlterTable
ALTER TABLE "TaxGroup" ADD COLUMN     "taxType" "TaxType" NOT NULL DEFAULT 'GST',
ADD COLUMN     "vatRate" DOUBLE PRECISION DEFAULT 0.0;

-- CreateTable
CREATE TABLE "AreaProductLink" (
    "id" TEXT NOT NULL,
    "areaId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "AreaProductLink_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AreaProductLink_areaId_productId_key" ON "AreaProductLink"("areaId", "productId");

-- AddForeignKey
ALTER TABLE "AreaProductLink" ADD CONSTRAINT "AreaProductLink_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "Area"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AreaProductLink" ADD CONSTRAINT "AreaProductLink_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
