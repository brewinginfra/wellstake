/*
  Warnings:

  - You are about to drop the column `sessionsPerFrequency` on the `Challenge` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Challenge" DROP COLUMN "sessionsPerFrequency",
ADD COLUMN     "sessionDescription" TEXT NOT NULL DEFAULT '';
