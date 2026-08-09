import type { TreeRenderData } from "@/lib/life-tree/render"
import type { DailyGrowth, GrowthSummary, WeeklyGoalState } from "@/lib/life-tree/types"

export function TreeSpiritPanel({
  renderData,
  todayGrowth,
  growthSummary,
  weeklyGoal,
}: {
  renderData: TreeRenderData | null
  todayGrowth?: DailyGrowth | null
  growthSummary?: GrowthSummary | null
  weeklyGoal?: WeeklyGoalState | null
}) {
  if (!renderData?.spirit) return null

  const response = buildSpiritResponse({ renderData, todayGrowth, growthSummary, weeklyGoal })

  return (
    <section className="spirit-panel" aria-label="树灵回应">
      <div className="spirit-head">
        <b>{response.title}</b>
        <span>{response.focus}</span>
      </div>
      <p>{response.message}</p>
    </section>
  )
}

function buildSpiritResponse({
  renderData,
  todayGrowth,
  growthSummary,
  weeklyGoal,
}: {
  renderData: TreeRenderData
  todayGrowth?: DailyGrowth | null
  growthSummary?: GrowthSummary | null
  weeklyGoal?: WeeklyGoalState | null
}) {
  if (!todayGrowth) {
    const nextGoal = weeklyGoal?.progress.find((item) => item.progress < 100)
    return {
      title: "树灵在等今天",
      focus: nextGoal ? `先照看${nextGoal.label}` : renderData.tree.stateName,
      message: nextGoal
        ? `今天还没有记录。先完成一点${nextGoal.label}就好，我会把它算进本周目标里。${renderData.spirit.message}`
        : `今天还没有记录。哪怕只是一点睡眠、运动、阅读或财富行动，也能让我知道你今天怎样生活过。${renderData.spirit.message}`,
    }
  }

  const strongest = getStrongestDimension(todayGrowth)
  const weakest = growthSummary?.weakestDimension
  const goalNudge = getGoalNudge(weeklyGoal)
  const streakText = growthSummary && growthSummary.currentStreak > 1 ? `你已经连续记录 ${growthSummary.currentStreak} 天，` : ""

  return {
    title: "树灵读懂了今天",
    focus: `${strongest.label}发光`,
    message: `${streakText}今天最亮的是${strongest.label}，它给了我 ${strongest.score} 分的力量。${goalNudge}${weakest && weakest.score < 60 ? `最近 7 天可以多照看${weakest.label}，先让它回到稳定节奏。` : "最近的节奏很完整，我会把这些细小的照料慢慢长成年轮。"}`,
  }
}

function getStrongestDimension(growth: DailyGrowth) {
  const dimensions = [
    { label: "睡眠", score: growth.sleepScore },
    { label: "运动", score: growth.sportScore },
    { label: "阅读", score: growth.readingScore },
    { label: "财富", score: growth.wealthScore },
  ]

  return dimensions.reduce((best, item) => item.score > best.score ? item : best)
}

function getGoalNudge(weeklyGoal?: WeeklyGoalState | null) {
  if (!weeklyGoal) return ""
  if (weeklyGoal.completedCount === 4) return "本周四项目标已经完成，树冠会记住这种稳定。"

  const shortest = weeklyGoal.progress
    .filter((item) => item.progress < 100)
    .sort((a, b) => a.progress - b.progress)[0]

  return shortest ? `本周还差一点${shortest.label}，补上它，整棵树会更平衡。` : ""
}
