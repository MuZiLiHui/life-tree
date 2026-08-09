import type { CSSProperties } from "react"
import type { DailyGrowth } from "@/lib/life-tree/types"

export function GrowthHistoryPanel({
  items,
  selectedDate,
  onSelectDate,
}: {
  items: DailyGrowth[]
  selectedDate: string
  onSelectDate: (date: string) => void
}) {
  const itemByDate = new Map(items.map((item) => [item.date, item]))
  const days = buildRecentDays(30)
  const maxGrowthPoints = Math.max(1, ...items.map((item) => item.growthPoints))

  return (
    <section className="panel">
      <h2>成长历史</h2>
      <label className="history-date-row">
        <span>日期</span>
        <input type="date" value={selectedDate} onChange={(event) => onSelectDate(event.target.value)} />
      </label>
      <div className="growth-calendar" aria-label="最近 30 天成长日历">
        {days.map((date) => {
          const item = itemByDate.get(date)
          const intensity = item ? Math.max(0.18, item.growthPoints / maxGrowthPoints) : 0

          return (
            <button
              className={date === selectedDate ? "active" : ""}
              type="button"
              key={date}
              onClick={() => onSelectDate(date)}
              style={{ "--growth-intensity": intensity } as CSSProperties}
              title={item ? `${date} +${item.growthPoints}` : `${date} 未记录`}
            >
              <span>{date.slice(8)}</span>
              <b>{item ? Math.round(item.growthPoints) : ""}</b>
            </button>
          )
        })}
      </div>
      <div className="history-list">
        {items.length === 0 ? <div className="empty-log">暂无历史记录</div> : items.slice(-5).reverse().map((item) => (
          <button className={item.date === selectedDate ? "active" : ""} type="button" key={item.id} onClick={() => onSelectDate(item.date)}>
            <span>{item.date}</span>
            <b>{item.growthPoints}</b>
          </button>
        ))}
      </div>
    </section>
  )
}

function buildRecentDays(days: number) {
  const today = new Date()
  const start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()))
  start.setUTCDate(start.getUTCDate() - days + 1)

  return Array.from({ length: days }, (_, index) => {
    const date = new Date(start)
    date.setUTCDate(start.getUTCDate() + index)
    return date.toISOString().slice(0, 10)
  })
}
