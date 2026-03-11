-- AlterTable
ALTER TABLE "AddonGroup" ADD COLUMN     "deletedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "AddonItem" ADD COLUMN     "deletedAt" TIMESTAMP(3);
