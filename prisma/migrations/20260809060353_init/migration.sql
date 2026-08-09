-- CreateEnum
CREATE TYPE "TreeType" AS ENUM ('WISDOM_CEDAR', 'OAK', 'PINE', 'MAPLE', 'BAMBOO');

-- CreateEnum
CREATE TYPE "TreeState" AS ENUM ('SEEDLING', 'YOUNG', 'MATURE', 'OLD', 'FOREST');

-- CreateEnum
CREATE TYPE "Season" AS ENUM ('SPRING', 'SUMMER', 'AUTUMN', 'WINTER');

-- CreateEnum
CREATE TYPE "LifeEventType" AS ENUM ('CAREER', 'FAMILY', 'EDUCATION', 'TRAVEL', 'HEALTH', 'WEALTH', 'RELATIONSHIP', 'ACHIEVEMENT', 'OTHER');

-- CreateEnum
CREATE TYPE "TreeLogType" AS ENUM ('TREE_CREATED', 'DAILY_GROWTH', 'LIFE_EVENT', 'STATE_CHANGED', 'ASSET_UNLOCKED', 'SYSTEM');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "birthday" TIMESTAMP(3) NOT NULL,
    "age" INTEGER NOT NULL,
    "zodiac" TEXT,
    "origin" TEXT,
    "career" TEXT,
    "avatar" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trees" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "tree_type" "TreeType" NOT NULL,
    "tree_name" TEXT NOT NULL,
    "tree_age" INTEGER NOT NULL,
    "height" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "state" "TreeState" NOT NULL DEFAULT 'SEEDLING',
    "season" "Season" NOT NULL DEFAULT 'SPRING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "trees_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tree_dna" (
    "id" UUID NOT NULL,
    "tree_id" UUID NOT NULL,
    "career_gene" TEXT,
    "origin_gene" TEXT,
    "zodiac_gene" TEXT,
    "color" TEXT,
    "environment" TEXT,
    "special_traits" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tree_dna_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tree_stats" (
    "id" UUID NOT NULL,
    "tree_id" UUID NOT NULL,
    "root_power" DOUBLE PRECISION NOT NULL DEFAULT 50,
    "branch_power" DOUBLE PRECISION NOT NULL DEFAULT 50,
    "leaf_power" DOUBLE PRECISION NOT NULL DEFAULT 50,
    "fruit_power" DOUBLE PRECISION NOT NULL DEFAULT 30,
    "wisdom_power" DOUBLE PRECISION NOT NULL DEFAULT 50,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tree_stats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "daily_growth" (
    "id" UUID NOT NULL,
    "tree_id" UUID NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "sleep_score" INTEGER NOT NULL,
    "sport_score" INTEGER NOT NULL,
    "reading_score" INTEGER NOT NULL,
    "wealth_score" INTEGER NOT NULL,
    "growth_points" DOUBLE PRECISION NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "daily_growth_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "life_events" (
    "id" UUID NOT NULL,
    "tree_id" UUID NOT NULL,
    "event_type" "LifeEventType" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "date" TIMESTAMP(3) NOT NULL,
    "tree_effect" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "life_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tree_assets" (
    "id" UUID NOT NULL,
    "tree_id" UUID NOT NULL,
    "asset_type" TEXT NOT NULL,
    "variant" TEXT NOT NULL DEFAULT 'default',
    "count" INTEGER NOT NULL DEFAULT 1,
    "metadata" JSONB,
    "source_type" TEXT,
    "source_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tree_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tree_logs" (
    "id" UUID NOT NULL,
    "tree_id" UUID NOT NULL,
    "log_type" "TreeLogType" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tree_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "trees_user_id_key" ON "trees"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "tree_dna_tree_id_key" ON "tree_dna"("tree_id");

-- CreateIndex
CREATE UNIQUE INDEX "tree_stats_tree_id_key" ON "tree_stats"("tree_id");

-- CreateIndex
CREATE INDEX "daily_growth_tree_id_date_idx" ON "daily_growth"("tree_id", "date");

-- CreateIndex
CREATE UNIQUE INDEX "daily_growth_tree_id_date_key" ON "daily_growth"("tree_id", "date");

-- CreateIndex
CREATE INDEX "life_events_tree_id_date_idx" ON "life_events"("tree_id", "date");

-- CreateIndex
CREATE INDEX "tree_assets_tree_id_asset_type_idx" ON "tree_assets"("tree_id", "asset_type");

-- CreateIndex
CREATE UNIQUE INDEX "tree_assets_tree_id_asset_type_variant_key" ON "tree_assets"("tree_id", "asset_type", "variant");

-- CreateIndex
CREATE INDEX "tree_logs_tree_id_created_at_idx" ON "tree_logs"("tree_id", "created_at");

-- AddForeignKey
ALTER TABLE "trees" ADD CONSTRAINT "trees_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tree_dna" ADD CONSTRAINT "tree_dna_tree_id_fkey" FOREIGN KEY ("tree_id") REFERENCES "trees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tree_stats" ADD CONSTRAINT "tree_stats_tree_id_fkey" FOREIGN KEY ("tree_id") REFERENCES "trees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_growth" ADD CONSTRAINT "daily_growth_tree_id_fkey" FOREIGN KEY ("tree_id") REFERENCES "trees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "life_events" ADD CONSTRAINT "life_events_tree_id_fkey" FOREIGN KEY ("tree_id") REFERENCES "trees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tree_assets" ADD CONSTRAINT "tree_assets_tree_id_fkey" FOREIGN KEY ("tree_id") REFERENCES "trees"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tree_logs" ADD CONSTRAINT "tree_logs_tree_id_fkey" FOREIGN KEY ("tree_id") REFERENCES "trees"("id") ON DELETE CASCADE ON UPDATE CASCADE;
