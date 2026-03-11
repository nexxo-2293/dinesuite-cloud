-- AlterTable
ALTER TABLE "SubscriptionPayment" ADD COLUMN     "billingAddress" TEXT,
ADD COLUMN     "finalAmount" DOUBLE PRECISION DEFAULT 0.0,
ADD COLUMN     "gstAmount" DOUBLE PRECISION DEFAULT 0.0,
ADD COLUMN     "gstNumber" TEXT;
