-- CreateTable
CREATE TABLE "AreaCategoryLink" (
    "id" TEXT NOT NULL,
    "areaId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "AreaCategoryLink_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AreaCategoryLink_areaId_categoryId_key" ON "AreaCategoryLink"("areaId", "categoryId");

-- AddForeignKey
ALTER TABLE "AreaCategoryLink" ADD CONSTRAINT "AreaCategoryLink_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "Area"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AreaCategoryLink" ADD CONSTRAINT "AreaCategoryLink_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
