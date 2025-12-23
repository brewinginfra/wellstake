-- CreateEnum
CREATE TYPE "MessageType" AS ENUM ('image', 'text');

-- AlterTable
ALTER TABLE "Message" ADD COLUMN     "type" "MessageType" NOT NULL DEFAULT 'text',
ADD COLUMN     "url" TEXT NOT NULL DEFAULT '';
