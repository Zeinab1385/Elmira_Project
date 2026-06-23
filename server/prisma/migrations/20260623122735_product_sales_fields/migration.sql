-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "minOrderQuantity" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "unitsPerBox" TEXT,
ADD COLUMN     "weightLabel" TEXT;
