"use client"

import { useEffect, useMemo, useState } from "react"
import type { TreeRenderData } from "@/lib/life-tree/render"
import type { DailyGrowth, GrowthSummary, WeeklyGoalState } from "@/lib/life-tree/types"

const quickQuestions = ["今天先做什么", "本周差什么", "最近怎么样"]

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

  return <TreeSpiritContent renderData={renderData} todayGrowth={todayGrowth} growthSummary={growthSummary} weeklyGoal={weeklyGoal} />
}

function TreeSpiritContent({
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

  const response = buildSpiritResponse({ renderData, todayGrowth, growthSummary, weeklyGoal })
  const [question, setQuestion] = useState("")
  const [answer, setAnswer] = useState(response.message)
  const context = useMemo(() => ({ renderData, todayGrowth, growthSummary, weeklyGoal }), [renderData, todayGrowth, growthSummary, weeklyGoal])

  useEffect(() => {
    setAnswer(response.message)
  }, [response.message])

  function askTreeSpirit(text: string) {
    const normalized = text.trim()
    if (!normalized) return
    setQuestion(normalized)
    setAnswer(buildSpiritAnswer(normalized, context))
  }

  return (
    <section className="spirit-panel" aria-label="树灵回应">
      <div className="spirit-head">
        <b>{response.title}</b>
        <span>{response.focus}</span>
      </div>
      <p>{response.message}</p>
      <div className="spirit-chat" aria-label="询问树灵">
        <div className="spirit-answer">{answer}</div>
        <div className="spirit-quick-actions">
          {quickQuestions.map((item) => (
            <button type="button" key={item} onClick={() => askTreeSpirit(item)}>{item}</button>
          ))}
        </div>
        <form
          className="spirit-chat-form"
          onSubmit={(event) => {
            event.preventDefault()
            askTreeSpirit(question)
          }}
        >
          <input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="问问树灵" />
          <button type="submit">回应</button>
        </form>
      </div>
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

function buildSpiritAnswer(
  question: string,
  context: {
    renderData: TreeRenderData
    todayGrowth?: DailyGrowth | null
    growthSummary?: GrowthSummary | null
    weeklyGoal?: WeeklyGoalState | null
  },
) {
  const text = question.toLowerCase()
  const weakest = context.growthSummary?.weakestDimension
  const shortestGoal = context.weeklyGoal?.progress
    .filter((item) => item.progress < 100)
    .sort((a, b) => a.progress - b.progress)[0]

  if (text.includes("先") || text.includes("做什么") || text.includes("建议")) {
    if (shortestGoal) return `先做${shortestGoal.label}。不用追求完美，完成一点点就会进入本周目标：现在是 ${shortestGoal.current}/${shortestGoal.target}${shortestGoal.unit}。`
    if (weakest) return `先照看${weakest.label}。最近 7 天它的平均分是 ${weakest.score}，先做一个很小的动作，让节奏不断。`
    return "先记录今天的一件真实小事。生命树需要的不是漂亮分数，而是你确实生活过的痕迹。"
  }

  if (text.includes("本周") || text.includes("目标") || text.includes("差")) {
    if (!context.weeklyGoal) return "本周目标还没有形成。我会先等你完成一次记录，再帮你看这周的方向。"
    if (context.weeklyGoal.completedCount === 4) return "本周四项目标已经完成。现在更适合维持节奏，不需要继续加压。"
    return shortestGoal
      ? `本周最需要补的是${shortestGoal.label}，目前完成 ${shortestGoal.progress}%。把它补到接近目标，树会长得更均衡。`
      : context.weeklyGoal.statusText
  }

  if (text.includes("最近") || text.includes("状态") || text.includes("怎么样")) {
    if (!context.growthSummary || context.growthSummary.daysRecorded === 0) return "最近还没有足够记录。我现在看到的是一片空地，第一条成长记录会让趋势开始出现。"
    return `最近 7 天记录了 ${context.growthSummary.daysRecorded} 天，连续 ${context.growthSummary.currentStreak} 天，覆盖率 ${context.growthSummary.coverageRate}%。${context.growthSummary.recommendation}`
  }

  if (text.includes("今天") || text.includes("表现")) {
    if (!context.todayGrowth) return "今天还没有记录。我会先等一份生活数据，再告诉你今天哪片叶子最亮。"
    const strongest = getStrongestDimension(context.todayGrowth)
    return `今天最亮的是${strongest.label}，分数是 ${strongest.score}。今天总成长 ${context.todayGrowth.growthPoints}，这份能量已经被我收进树里。`
  }

  return weakest
    ? `我先看见的是${weakest.label}。它不是问题，只是这段时间最需要轻轻照看的地方。先做一个小动作，生命树会比你想象中更快回应。`
    : context.renderData.spirit.message
}
