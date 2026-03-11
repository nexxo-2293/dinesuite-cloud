-- AlterTable
ALTER TABLE "AreaCategoryLink" ADD COLUMN     "deletedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "AreaMenuItemLink" ADD COLUMN     "deletedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "AreaMenuPackLink" ADD COLUMN     "deletedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "AreaProductLink" ADD COLUMN     "deletedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "MenuPackCategoryLink" ADD COLUMN     "deletedAt" TIMESTAMP(3);
