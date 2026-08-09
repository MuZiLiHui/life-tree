-- CreateEnum
CREATE TYPE "WealthAction" AS ENUM ('NONE', 'TRACKED', 'SAVED', 'INVESTED', 'EARNED');

-- AlterTable
ALTER TABLE "daily_growth"
ADD COLUMN "sleep_hours" DOUBLE PRECISION,
ADD COLUMN "sport_minutes" INTEGER,
ADD COLUMN "reading_minutes" INTEGER,
ADD COLUMN "wealth_action" "WealthAction";
