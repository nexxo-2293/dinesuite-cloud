/*
  Warnings:

  - You are about to drop the column `isVeg` on the `GlobalMenuItem` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "GlobalMenuItem" DROP COLUMN "isVeg",
ADD COLUMN     "foodType" "FoodType" NOT NULL DEFAULT 'VEG';
