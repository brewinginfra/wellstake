/*
  Warnings:

  - Added the required column `activity` to the `Challenge` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ChallengeActivity" AS ENUM ('RUNNING', 'WALKING', 'WORKOUT');

-- AlterTable
ALTER TABLE "Challenge" ADD COLUMN     "activity" "ChallengeActivity" NOT NULL;
