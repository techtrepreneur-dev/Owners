/*
  Warnings:

  - You are about to drop the column `photoUrls` on the `Property` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Property" DROP COLUMN "photoUrls",
ADD COLUMN     "mediaUrls" TEXT NOT NULL DEFAULT '';
