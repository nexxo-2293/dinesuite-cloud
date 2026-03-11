/*
  Warnings:

  - Added the required column `updatedAt` to the `Expense` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Expense" ADD COLUMN     "billNumber" TEXT,
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "createdBy" TEXT,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "paymentMode" TEXT,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "billDate" TIMESTAMP(3),
ADD COLUMN     "billNo" TEXT,
ADD COLUMN     "billType" TEXT,
ADD COLUMN     "cancellationReason" TEXT,
ADD COLUMN     "firstKotAt" TIMESTAMP(3),
ADD COLUMN     "paidAmount" DOUBLE PRECISION,
ADD COLUMN     "parentSessionId" TEXT,
ADD COLUMN     "paymentMode" TEXT,
ADD COLUMN     "preparationTime" INTEGER,
ADD COLUMN     "splitCount" INTEGER DEFAULT 1,
ADD COLUMN     "splitIndex" INTEGER,
ADD COLUMN     "waivedOff" DOUBLE PRECISION DEFAULT 0.0;

-- CreateTable
CREATE TABLE "SettlementKot" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "sequenceNo" INTEGER NOT NULL,
    "startedAt" TIMESTAMP(3),
    "foodReadyAt" TIMESTAMP(3),
    "kitchenNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SettlementKot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SettlementKotItem" (
    "id" TEXT NOT NULL,
    "kotId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "qty" INTEGER NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "total" DOUBLE PRECISION NOT NULL,
    "addons" TEXT,
    "note" TEXT,

    CONSTRAINT "SettlementKotItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SettlementKot_orderId_idx" ON "SettlementKot"("orderId");

-- CreateIndex
CREATE INDEX "SettlementKotItem_kotId_idx" ON "SettlementKotItem"("kotId");

-- CreateIndex
CREATE INDEX "Expense_hotelId_createdAt_idx" ON "Expense"("hotelId", "createdAt");

-- CreateIndex
CREATE INDEX "Expense_hotelId_deletedAt_idx" ON "Expense"("hotelId", "deletedAt");

-- CreateIndex
CREATE INDEX "Order_hotelId_status_idx" ON "Order"("hotelId", "status");

-- AddForeignKey
ALTER TABLE "SettlementKot" ADD CONSTRAINT "SettlementKot_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SettlementKotItem" ADD CONSTRAINT "SettlementKotItem_kotId_fkey" FOREIGN KEY ("kotId") REFERENCES "SettlementKot"("id") ON DELETE CASCADE ON UPDATE CASCADE;
