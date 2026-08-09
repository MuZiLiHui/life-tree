"use client"

import { useEffect, useState } from "react"

export type GrowthMetrics = {
  sleepHours: number
  sportMinutes: number
  readingMinutes: number
  wealthAction: "NONE" | "TRACKED" | "SAVED" | "INVESTED" | "EARNED"
}

type Scores = {
  sleepScore: number
  sportScore: number
  readingScore: number
  wealthScore: number
}

const wealthOptions: { value: GrowthMetrics["wealthAction"]; label: string }[] = [
  { value: "NONE", label: "今天没记录" },
  { value: "TRACKED", label: "记账/复盘" },
  { value: "SAVED", label: "储蓄/少花" },
  { value: "INVESTED", label: "投资/配置" },
  { value: "EARNED", label: "收入/成交" },
]

export function DailyGrowthForm({
  disabled,
  alreadySubmitted,
  initialMetrics,
  initialScores,
  title = "今日成长",
  onSubmit,
}: {
  disabled: boolean
  alreadySubmitted: boolean
  initialMetrics?: GrowthMetrics | null
  initialScores?: Scores | null
  title?: string
  onSubmit: (metrics: GrowthMetrics) => Promise<void>
}) {
  const [metrics, setMetrics] = useState<GrowthMetrics>({ sleepHours: 7.5, sportMinutes: 30, readingMinutes: 30, wealthAction: "TRACKED" })
  const preview = buildGrowthPreview(metrics)

  useEffect(() => {
    if (initialMetrics) {
      setMetrics(initialMetrics)
      return
    }

    if (!initialScores) {
      setMetrics({ sleepHours: 7.5, sportMinutes: 30, readingMinutes: 30, wealthAction: "TRACKED" })
      return
    }
    setMetrics({
      sleepHours: estimateSleepHours(initialScores.sleepScore),
      sportMinutes: Math.round((initialScores.sportScore / 100) * 45),
      readingMinutes: Math.round((initialScores.readingScore / 100) * 60),
      wealthAction: estimateWealthAction(initialScores.wealthScore),
    })
  }, [initialMetrics, initialScores])

  function update<K extends keyof GrowthMetrics>(key: K, value: GrowthMetrics[K]) {
    setMetrics((current) => ({ ...current, [key]: value }))
  }

  return (
    <section className="panel">
      <h2>{title}</h2>
      <label className="metric-row">
        <span>睡眠</span>
        <input type="number" min="0" max="16" step="0.5" value={metrics.sleepHours} onChange={(event) => update("sleepHours", Number(event.target.value))} />
        <b>小时</b>
      </label>
      <label className="metric-row">
        <span>运动</span>
        <input type="number" min="0" max="600" step="5" value={metrics.sportMinutes} onChange={(event) => update("sportMinutes", Number(event.target.value))} />
        <b>分钟</b>
      </label>
      <label className="metric-row">
        <span>阅读</span>
        <input type="number" min="0" max="600" step="5" value={metrics.readingMinutes} onChange={(event) => update("readingMinutes", Number(event.target.value))} />
        <b>分钟</b>
      </label>
      <label className="metric-row metric-select-row">
        <span>财富</span>
        <select value={metrics.wealthAction} onChange={(event) => update("wealthAction", event.target.value as GrowthMetrics["wealthAction"])}>
          {wealthOptions.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
        </select>
      </label>
      <div className="growth-preview" aria-label="成长预览">
        <div className="growth-preview-head">
          <span>预计成长</span>
          <b>+{preview.growthPoints}</b>
          <small>树高 +{preview.heightDelta.toFixed(4)} m</small>
        </div>
        <div className="growth-preview-grid">
          {preview.rows.map((row) => (
            <div key={row.label}>
              <span>{row.label}</span>
              <b>{row.score}</b>
            </div>
          ))}
        </div>
      </div>
      <button className="primary-button" disabled={disabled} type="button" onClick={() => onSubmit(metrics)}>
        {disabled ? "正在保存" : alreadySubmitted ? "修改这天成长" : "记录这天成长"}
      </button>
    </section>
  )
}

function estimateSleepHours(score: number) {
  if (score >= 95) return 8
  if (score >= 70) return Math.round((5 + (score - 70) / 10) * 2) / 2
  return Math.max(0, Math.round((score / 10) * 2) / 2)
}

function estimateWealthAction(score: number): GrowthMetrics["wealthAction"] {
  if (score >= 95) return "EARNED"
  if (score >= 85) return "INVESTED"
  if (score >= 70) return "SAVED"
  if (score >= 45) return "TRACKED"
  return "NONE"
}

function buildGrowthPreview(metrics: GrowthMetrics) {
  const scores = {
    sleepScore: scoreSleep(metrics.sleepHours),
    sportScore: scoreSport(metrics.sportMinutes),
    readingScore: scoreReading(metrics.readingMinutes),
    wealthScore: scoreWealth(metrics.wealthAction),
  }
  const growthPoints = round(
    scores.sleepScore * 0.35 +
    scores.sportScore * 0.3 +
    scores.readingScore * 0.2 +
    scores.wealthScore * 0.15,
  )

  return {
    growthPoints,
    heightDelta: round(growthPoints * 0.0004, 4),
    rows: [
      { label: "睡眠", score: scores.sleepScore },
      { label: "运动", score: scores.sportScore },
      { label: "阅读", score: scores.readingScore },
      { label: "财富", score: scores.wealthScore },
    ],
  }
}

function scoreSleep(hours: number) {
  if (hours <= 0) return 0
  if (hours < 5) return Math.round(hours * 10)
  if (hours <= 8) return Math.round(70 + (hours - 5) * 10)
  if (hours <= 9) return 95
  return Math.max(65, Math.round(95 - (hours - 9) * 10))
}

function scoreSport(minutes: number) {
  return Math.min(100, Math.round((Math.max(minutes, 0) / 45) * 100))
}

function scoreReading(minutes: number) {
  return Math.min(100, Math.round((Math.max(minutes, 0) / 60) * 100))
}

function scoreWealth(action: GrowthMetrics["wealthAction"]) {
  const scores: Record<GrowthMetrics["wealthAction"], number> = {
    NONE: 20,
    TRACKED: 55,
    SAVED: 75,
    INVESTED: 90,
    EARNED: 100,
  }

  return scores[action]
}

function round(value: number, digits = 1) {
  return Number(value.toFixed(digits))
}
