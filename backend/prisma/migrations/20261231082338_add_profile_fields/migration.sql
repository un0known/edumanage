-- AlterTable
ALTER TABLE "Institute" ADD COLUMN     "address" TEXT,
ADD COLUMN     "establishedYear" INTEGER,
ADD COLUMN     "phone" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "phone" TEXT;
