/*
  Warnings:

  - Changed the type of `activity` on the `Challenge` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "ChallengeActivity" AS ENUM ('RUNNING', 'WALKING', 'WORKOUT');

-- AlterTable
ALTER TABLE "Challenge" DROP COLUMN "activity",
ADD COLUMN     "activity" "ChallengeActivity" NOT NULL;
