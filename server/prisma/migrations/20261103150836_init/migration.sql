-- AlterTable
ALTER TABLE "Property" ADD COLUMN     "pendingStatus" BOOLEAN NOT NULL DEFAULT true,
ALTER COLUMN "activeStatus" SET DEFAULT true,
ALTER COLUMN "publishStatus" SET DEFAULT true,
ALTER COLUMN "availStatus" SET DEFAULT true;
