"use client"

import { useEffect, useState } from "react"
import type { WeeklyGoalInput, WeeklyGoalState } from "@/lib/life-tree/types"

export function WeeklyGoalPanel({ state, busy, onSave }: { state: WeeklyGoalState | null; busy: boolean; onSave: (input: WeeklyGoalInput) => Promise<void> }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<WeeklyGoalInput>({ targetSleepHours: 49, targetSportMinutes: 150, targetReadingMinutes: 210, targetWealthActions: 3 })

  useEffect(() => {
    if (!state) return
    setDraft({
      targetSleepHours: state.goal.targetSleepHours,
      targetSportMinutes: state.goal.targetSportMinutes,
      targetReadingMinutes: state.goal.targetReadingMinutes,
      targetWealthActions: state.goal.targetWealthActions,
    })
  }, [state])

  function update(key: keyof WeeklyGoalInput, value: number) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>本周目标</h2>
        <button className="text-button" type="button" onClick={() => setEditing((value) => !value)}>{editing ? "收起" : "编辑"}</button>
      </div>
      <div className="goal-overview">
        <strong>{state?.overallProgress ?? 0}%</strong>
        <span>{state?.statusText ?? "设置本周目标后，生命树会追踪你的成长方向。"}</span>
      </div>
      <div className="goal-progress-list">
        {(state?.progress ?? []).map((item) => (
          <div className="goal-progress-row" key={item.key}>
            <span>{item.label}</span>
            <div><i style={{ width: `${Math.min(item.progress, 100)}%` }} /></div>
            <b>{item.current}/{item.target}{item.unit}</b>
          </div>
        ))}
      </div>
      {editing ? (
        <div className="goal-form">
          <label className="field-row">
            <span>睡眠</span>
            <input type="number" min="0" max="84" step="0.5" value={draft.targetSleepHours} onChange={(event) => update("targetSleepHours", Number(event.target.value))} />
          </label>
          <label className="field-row">
            <span>运动</span>
            <input type="number" min="0" max="3000" step="10" value={draft.targetSportMinutes} onChange={(event) => update("targetSportMinutes", Number(event.target.value))} />
          </label>
          <label className="field-row">
            <span>阅读</span>
            <input type="number" min="0" max="3000" step="10" value={draft.targetReadingMinutes} onChange={(event) => update("targetReadingMinutes", Number(event.target.value))} />
          </label>
          <label className="field-row">
            <span>财富</span>
            <input type="number" min="0" max="21" step="1" value={draft.targetWealthActions} onChange={(event) => update("targetWealthActions", Number(event.target.value))} />
          </label>
          <button className="secondary-button" disabled={busy} type="button" onClick={() => onSave(draft)}>保存本周目标</button>
        </div>
      ) : null}
    </section>
  )
}
