"use client"

import { useEffect, useMemo, useState } from "react"
import { DailyGrowthForm, type GrowthMetrics } from "@/components/daily-growth/daily-growth-form"
import { WeeklyGoalPanel } from "@/components/goals/weekly-goal-panel"
import { LifeEventPanel } from "@/components/life-events/life-event-panel"
import { GrowthHistoryPanel } from "@/components/growth/growth-history-panel"
import { GrowthSummaryPanel } from "@/components/growth/growth-summary-panel"
import { TreeLogTimeline } from "@/components/logs/tree-log-timeline"
import { OnboardingForm } from "@/components/onboarding/onboarding-form"
import { SettingsPanel } from "@/components/settings/settings-panel"
import { LifeTreeScene } from "@/components/tree/life-tree-scene"
import { TreeHUD } from "@/components/tree/tree-hud"
import { TreeSpiritPanel } from "@/components/tree/tree-spirit-panel"
import type { TreeRenderData } from "@/lib/life-tree/render"
import type { DailyGrowth, GrowthSummary, LifeEvent, LifeEventType, TreeLog, UserProfile, WeeklyGoalInput, WeeklyGoalState } from "@/lib/life-tree/types"

type RenderResponse = ({ needsOnboarding: false } & TreeRenderData) | { needsOnboarding: true; step: "profile" | "tree" }

type GrowthResponse = {
  ok: true
  statsDelta: Record<string, number>
  treeUpdates: {
    heightDelta: number
    newHeight: number
    stateChanged: boolean
    newState: string
    unlockedAssets: { title: string }[]
  }
  render: TreeRenderData
}

type SideTab = "growth" | "events" | "diary" | "settings" | "logs"
type NoticeTone = "info" | "success" | "error"

export function LifeTreeApp() {
  const [renderData, setRenderData] = useState<TreeRenderData | null>(null)
  const [onboardingStep, setOnboardingStep] = useState<"profile" | "tree" | null>(null)
  const [logs, setLogs] = useState<TreeLog[]>([])
  const [diaryLogs, setDiaryLogs] = useState<TreeLog[]>([])
  const [loading, setLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState("正在唤醒生命树。")
  const [messageTone, setMessageTone] = useState<NoticeTone>("info")
  const [lastGrowth, setLastGrowth] = useState<GrowthResponse | null>(null)
  const [selectedDateGrowth, setSelectedDateGrowth] = useState<DailyGrowth | null>(null)
  const [user, setUser] = useState<UserProfile | null>(null)
  const [lifeEvents, setLifeEvents] = useState<LifeEvent[]>([])
  const [growthItems, setGrowthItems] = useState<DailyGrowth[]>([])
  const [growthSummary, setGrowthSummary] = useState<GrowthSummary | null>(null)
  const [growthCalendarItems, setGrowthCalendarItems] = useState<DailyGrowth[]>([])
  const [weeklyGoal, setWeeklyGoal] = useState<WeeklyGoalState | null>(null)
  const [activeTab, setActiveTab] = useState<SideTab>("growth")
  const today = useMemo(() => new Date().toISOString().slice(0, 10), [])
  const [selectedDate, setSelectedDate] = useState(today)

  function setStatus(text: string, tone: NoticeTone = "info") {
    setMessage(text)
    setMessageTone(tone)
  }

  async function refresh() {
    const renderJson = await fetchRequiredJson<RenderResponse>("/api/v1/tree/render")
    if (renderJson.needsOnboarding) {
      setOnboardingStep(renderJson.step)
      setRenderData(null)
    } else {
      setOnboardingStep(null)
      const { needsOnboarding: _needsOnboarding, ...treeRender } = renderJson
      setRenderData(treeRender)
    }

    const [logsJson, diaryLogsJson, selectedGrowthJson, growthHistoryJson, growthCalendarJson, weeklyGoalJson, userJson, lifeEventsJson] = await Promise.all([
      fetchOptionalJson<{ items: TreeLog[] }>("/api/v1/tree/logs?limit=20"),
      fetchOptionalJson<{ items: TreeLog[] }>("/api/v1/tree/logs?limit=30&kind=tree_diary"),
      fetchOptionalJson<{ item: DailyGrowth | null }>(`/api/v1/daily-growth?date=${selectedDate}`),
      fetchOptionalJson<{ items: DailyGrowth[]; summary: GrowthSummary }>("/api/v1/daily-growth?days=7"),
      fetchOptionalJson<{ items: DailyGrowth[]; summary: GrowthSummary }>("/api/v1/daily-growth?days=30"),
      fetchOptionalJson<{ state: WeeklyGoalState | null }>("/api/v1/weekly-goal"),
      fetchOptionalJson<{ user: UserProfile | null }>("/api/v1/me"),
      fetchOptionalJson<{ items: LifeEvent[] }>("/api/v1/life-events?limit=20"),
    ])

    if (logsJson) setLogs(logsJson.items ?? [])
    if (diaryLogsJson) setDiaryLogs(diaryLogsJson.items ?? [])
    setSelectedDateGrowth(selectedGrowthJson?.item ?? null)
    if (userJson) setUser(userJson.user)
    if (growthHistoryJson) {
      setGrowthItems(growthHistoryJson.items ?? [])
      setGrowthSummary(growthHistoryJson.summary ?? null)
    }
    if (growthCalendarJson) setGrowthCalendarItems(growthCalendarJson.items ?? [])
    if (weeklyGoalJson) setWeeklyGoal(weeklyGoalJson.state)
    if (lifeEventsJson) setLifeEvents(lifeEventsJson.items ?? [])
  }

  async function loadApp() {
    setLoading(true)
    setLoadFailed(false)
    setStatus("正在唤醒生命树。")

    try {
      await refresh()
      setStatus("今天可以记录一次成长。", "success")
    } catch {
      setLoadFailed(true)
      setStatus("生命树加载失败，请检查数据库连接后重试。", "error")
    } finally {
      setLoading(false)
    }
  }

  async function runSubmitting(action: () => Promise<void>, fallbackMessage: string) {
    setSubmitting(true)
    try {
      await action()
    } catch {
      setStatus(fallbackMessage, "error")
    } finally {
      setSubmitting(false)
    }
  }

  useEffect(() => {
    void loadApp()
  }, [])

  useEffect(() => {
    if (!loading) {
      refresh().catch(() => setStatus("这天的成长记录加载失败，请稍后重试。", "error"))
    }
  }, [selectedDate])

  const selectedGrowth = growthItems.find((item) => item.date === selectedDate)
  const alreadyGrownSelectedDate = Boolean(selectedDateGrowth) || Boolean(selectedGrowth)

  async function handleCreateProfile(input: { name: string; birthday: string; origin: string; career: string }) {
    setStatus("正在绑定生命信息。")
    await runSubmitting(async () => {
      const response = await fetch("/api/v1/me/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      })
      if (!response.ok) throw new Error("PROFILE_CREATE_FAILED")
      await refresh()
    }, "生命信息绑定失败，请稍后重试。")
  }

  async function handleInitTree() {
    setStatus("正在生成生命树。")
    await runSubmitting(async () => {
      const response = await fetch("/api/v1/tree/init", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      })
      if (!response.ok) throw new Error("TREE_INIT_FAILED")
      await refresh()
    }, "生命树生成失败，请稍后重试。")
  }

  async function handleSubmit(input: GrowthMetrics) {
    setSubmitting(true)
    setStatus("正在把这天的生活能量交给生命树。")

    try {
      const response = await fetch("/api/v1/daily-growth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: selectedDate, ...input }),
      })

      const payload = await response.json()

      if (!response.ok) {
        setStatus(payload.error?.message ?? "这天暂时不能提交成长。", "error")
        return
      }

      setLastGrowth(payload)
      setRenderData(payload.render)
      await refresh()
      setStatus(alreadyGrownSelectedDate ? "成长记录已更新。" : "生命树完成了这天的成长。", "success")
    } catch {
      setStatus("成长记录保存失败，请稍后再试。", "error")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleLifeEventSubmit(input: { eventType: LifeEventType; title: string; description: string; date: string }) {
    setStatus("正在把人生事件刻进生命树。")
    await runSubmitting(async () => {
      const response = await fetch("/api/v1/life-events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      })
      const payload = await response.json()
      if (!response.ok) {
        setStatus(payload.error?.message ?? "人生事件暂时无法保存。", "error")
        return
      }
      setRenderData(payload.render)
      await refresh()
      setStatus("生命树记住了这件事。", "success")
    }, "人生事件保存失败，请稍后重试。")
  }

  async function handleSaveWeeklyGoal(input: WeeklyGoalInput) {
    setSubmitting(true)
    setStatus("正在更新本周目标。")

    try {
      const response = await fetch("/api/v1/weekly-goal", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      })
      const payload = await response.json()

      if (!response.ok) {
        setStatus(payload.error?.message ?? "本周目标暂时无法保存。", "error")
        return
      }

      setWeeklyGoal(payload.state)
      await refresh()
      setStatus("本周目标已更新。", "success")
    } catch {
      setStatus("本周目标保存失败，请稍后再试。", "error")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleLifeEventUpdate(id: string, input: { eventType: LifeEventType; title: string; description: string; date: string }) {
    setStatus("正在更新人生事件。")
    await runSubmitting(async () => {
      const response = await fetch("/api/v1/life-events", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...input }),
      })
      const payload = await response.json()
      if (response.ok) {
        setRenderData(payload.render)
        await refresh()
      }
      setStatus(response.ok ? "人生事件已更新。" : payload.error?.message ?? "人生事件暂时无法更新。", response.ok ? "success" : "error")
    }, "人生事件更新失败，请稍后重试。")
  }

  async function handleLifeEventDelete(id: string) {
    setStatus("正在删除人生事件。")
    await runSubmitting(async () => {
      const response = await fetch(`/api/v1/life-events?id=${id}`, { method: "DELETE" })
      const payload = await response.json()
      if (response.ok) {
        setRenderData(payload.render)
        await refresh()
      }
      setStatus(response.ok ? "人生事件已删除。" : payload.error?.message ?? "人生事件暂时无法删除。", response.ok ? "success" : "error")
    }, "人生事件删除失败，请稍后重试。")
  }

  async function handleSaveProfile(input: { name: string; birthday: string; origin: string; career: string }) {
    setStatus("正在更新主人信息。")
    await runSubmitting(async () => {
      const response = await fetch("/api/v1/me/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      })
      if (!response.ok) throw new Error("PROFILE_UPDATE_FAILED")
      await refresh()
      setStatus("主人信息已更新。", "success")
    }, "主人信息更新失败，请稍后重试。")
  }

  async function handleSaveTreeName(treeName: string) {
    setStatus("正在更新树名。")
    await runSubmitting(async () => {
      const response = await fetch("/api/v1/tree", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ treeName }),
      })
      const payload = await response.json()
      if (response.ok) {
        setRenderData(payload.render)
        await refresh()
      }
      setStatus(response.ok ? "树名已更新。" : payload.error?.message ?? "树名暂时无法更新。", response.ok ? "success" : "error")
    }, "树名更新失败，请稍后重试。")
  }

  if (onboardingStep) {
    return <OnboardingForm mode={onboardingStep} busy={submitting} onCreateProfile={handleCreateProfile} onInitTree={handleInitTree} />
  }

  return (
    <main className="app-shell">
      <section className="tree-stage" aria-label="生命树">
        <TreeHUD renderData={renderData} loading={loading} statusText={selectedDateGrowth ? "这天已成长" : "这天未成长"} />
        <LifeTreeScene renderData={renderData} isGrowing={submitting || Boolean(lastGrowth)} />
        <TreeSpiritPanel renderData={renderData} todayGrowth={selectedDate === today ? selectedDateGrowth : null} growthSummary={growthSummary} weeklyGoal={weeklyGoal} />
        <StatsGrid renderData={renderData} />
      </section>

      <aside className="side-panel">
        <NoticeBar tone={messageTone} message={message} busy={submitting || loading} onRetry={loadFailed ? loadApp : undefined} />
        <nav className="side-tabs" aria-label="侧栏视图">
          <button className={activeTab === "growth" ? "active" : ""} type="button" onClick={() => setActiveTab("growth")}>成长</button>
          <button className={activeTab === "events" ? "active" : ""} type="button" onClick={() => setActiveTab("events")}>事件</button>
          <button className={activeTab === "diary" ? "active" : ""} type="button" onClick={() => setActiveTab("diary")}>日记</button>
          <button className={activeTab === "settings" ? "active" : ""} type="button" onClick={() => setActiveTab("settings")}>设置</button>
          <button className={activeTab === "logs" ? "active" : ""} type="button" onClick={() => setActiveTab("logs")}>日志</button>
        </nav>

        {activeTab === "growth" ? (
          <>
            <DailyGrowthForm
              disabled={submitting}
              alreadySubmitted={alreadyGrownSelectedDate}
              initialMetrics={getGrowthMetrics(selectedDateGrowth)}
              initialScores={selectedDateGrowth}
              title={`${selectedDate} 成长`}
              onSubmit={handleSubmit}
            />
            <WeeklyGoalPanel state={weeklyGoal} busy={submitting} onSave={handleSaveWeeklyGoal} />
            <section className="panel">
              <h2>本次变化</h2>
              <div className="result-text">
                {lastGrowth ? (
                  <>
                    <strong>树高 +{lastGrowth.treeUpdates.heightDelta.toFixed(4)} m</strong>
                    <span>根系 +{lastGrowth.statsDelta.rootPower}，树枝 +{lastGrowth.statsDelta.branchPower}，叶片 +{lastGrowth.statsDelta.leafPower}，果实 +{lastGrowth.statsDelta.fruitPower}，智慧 +{lastGrowth.statsDelta.wisdomPower}。</span>
                  </>
                ) : (
                  <span>{message}</span>
                )}
              </div>
            </section>
            <GrowthSummaryPanel items={growthItems} summary={growthSummary} />
            <GrowthHistoryPanel items={growthCalendarItems} selectedDate={selectedDate} onSelectDate={setSelectedDate} />
          </>
        ) : null}

        {activeTab === "events" ? (
          <>
            <LifeEventPanel items={lifeEvents} busy={submitting} onSubmit={handleLifeEventSubmit} onUpdate={handleLifeEventUpdate} onDelete={handleLifeEventDelete} />
            <AssetPanel renderData={renderData} />
          </>
        ) : null}

        {activeTab === "settings" ? (
          <>
            <ProfilePanel user={user} />
            <SettingsPanel user={user} renderData={renderData} busy={submitting} onSaveProfile={handleSaveProfile} onSaveTreeName={handleSaveTreeName} />
          </>
        ) : null}

        {activeTab === "diary" ? <TreeLogTimeline logs={diaryLogs} title="树灵日记" emptyText="还没有日记。记录一次成长后，树灵会写下当天的感觉。" /> : null}

        {activeTab === "logs" ? <TreeLogTimeline logs={logs} /> : null}
      </aside>
    </main>
  )
}

async function fetchRequiredJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { cache: "no-store" })
  if (!response.ok) throw new Error(`REQUEST_FAILED:${url}`)
  return response.json() as Promise<T>
}

async function fetchOptionalJson<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url, { cache: "no-store" })
    if (!response.ok) return null
    return response.json() as Promise<T>
  } catch {
    return null
  }
}

function NoticeBar({ tone, message, busy, onRetry }: { tone: NoticeTone; message: string; busy: boolean; onRetry?: () => void }) {
  return (
    <section className={`notice-bar ${tone}`} aria-live="polite">
      <span className={busy ? "notice-dot active" : "notice-dot"} />
      <p>{message}</p>
      {onRetry ? <button type="button" onClick={onRetry}>重试</button> : null}
    </section>
  )
}

function getGrowthMetrics(growth: DailyGrowth | null): GrowthMetrics | null {
  if (!growth) return null
  if (
    growth.sleepHours === undefined ||
    growth.sportMinutes === undefined ||
    growth.readingMinutes === undefined ||
    growth.wealthAction === undefined
  ) {
    return null
  }

  return {
    sleepHours: growth.sleepHours,
    sportMinutes: growth.sportMinutes,
    readingMinutes: growth.readingMinutes,
    wealthAction: growth.wealthAction,
  }
}

function ProfilePanel({ user }: { user: UserProfile | null }) {
  if (!user) return null

  return (
    <section className="panel">
      <h2>主人信息</h2>
      <div className="profile-grid">
        <span>姓名</span><b>{user.name}</b>
        <span>年龄</span><b>{user.age}</b>
        <span>家乡</span><b>{user.origin}</b>
        <span>职业</span><b>{user.career}</b>
      </div>
    </section>
  )
}

function StatsGrid({ renderData }: { renderData: TreeRenderData | null }) {
  const stats = renderData?.stats
  const items = [
    ["根系", stats?.rootPower],
    ["树枝", stats?.branchPower],
    ["叶片", stats?.leafPower],
    ["果实", stats?.fruitPower],
    ["智慧", stats?.wisdomPower],
  ]

  return (
    <div className="stats-grid">
      {items.map(([label, value]) => (
        <div className="stat" key={label}>
          <strong>{typeof value === "number" ? value.toFixed(1) : "--"}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  )
}

function AssetPanel({ renderData }: { renderData: TreeRenderData | null }) {
  const elements = renderData?.elements
  const items = [
    ["叶片", elements?.leaves],
    ["花朵", elements?.flowers],
    ["果实", elements?.fruits],
    ["守护鸟", elements?.birds],
  ]

  return (
    <section className="panel">
      <h2>树上元素</h2>
      <div className="mini-grid">
        {items.map(([label, value]) => (
          <div className="mini" key={label}>
            <b>{value ?? "--"}</b>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
