/*
  Warnings:

  - You are about to drop the column `maxSelect` on the `NestedOption` table. All the data in the column will be lost.
  - You are about to drop the column `minSelect` on the `NestedOption` table. All the data in the column will be lost.
  - You are about to drop the column `maxSelect` on the `Option` table. All the data in the column will be lost.
  - You are about to drop the column `minSelect` on the `Option` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Hotel" ADD COLUMN     "demoExpiresAt" TIMESTAMP(3),
ADD COLUMN     "isDemo" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "NestedOption" DROP COLUMN "maxSelect",
DROP COLUMN "minSelect";

-- AlterTable
ALTER TABLE "NestedOptionGroup" ADD COLUMN     "maxSelect" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "minSelect" INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "Option" DROP COLUMN "maxSelect",
DROP COLUMN "minSelect";

-- AlterTable
ALTER TABLE "OptionGroup" ADD COLUMN     "maxSelect" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "minSelect" INTEGER NOT NULL DEFAULT 1;
