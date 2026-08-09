-- CreateTable
CREATE TABLE "weekly_goals" (
    "id" UUID NOT NULL,
    "tree_id" UUID NOT NULL,
    "week_start" TIMESTAMP(3) NOT NULL,
    "target_sleep_hours" DOUBLE PRECISION NOT NULL DEFAULT 49,
    "target_sport_minutes" INTEGER NOT NULL DEFAULT 150,
    "target_reading_minutes" INTEGER NOT NULL DEFAULT 210,
    "target_wealth_actions" INTEGER NOT NULL DEFAULT 3,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "weekly_goals_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "weekly_goals_tree_id_week_start_idx" ON "weekly_goals"("tree_id", "week_start");

-- CreateIndex
CREATE UNIQUE INDEX "weekly_goals_tree_id_week_start_key" ON "weekly_goals"("tree_id", "week_start");

-- AddForeignKey
ALTER TABLE "weekly_goals" ADD CONSTRAINT "weekly_goals_tree_id_fkey" FOREIGN KEY ("tree_id") REFERENCES "trees"("id") ON DELETE CASCADE ON UPDATE CASCADE;
