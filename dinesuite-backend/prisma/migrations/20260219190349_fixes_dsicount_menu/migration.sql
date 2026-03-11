/*
  Warnings:

  - You are about to drop the column `maxSelect` on the `NestedOptionGroup` table. All the data in the column will be lost.
  - You are about to drop the column `minSelect` on the `NestedOptionGroup` table. All the data in the column will be lost.
  - You are about to drop the column `maxSelect` on the `OptionGroup` table. All the data in the column will be lost.
  - You are about to drop the column `minSelect` on the `OptionGroup` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "NestedOption" ADD COLUMN     "maxSelect" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "minSelect" INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "NestedOptionGroup" DROP COLUMN "maxSelect",
DROP COLUMN "minSelect";

-- AlterTable
ALTER TABLE "Option" ADD COLUMN     "maxSelect" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "minSelect" INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "OptionGroup" DROP COLUMN "maxSelect",
DROP COLUMN "minSelect",
ALTER COLUMN "isRequired" SET DEFAULT true;
