import type { DailyGrowth } from "@/lib/life-tree/types"

type GrowthSummary = {
  daysRecorded: number
  avgSleepScore: number
  avgSportScore: number
  avgReadingScore: number
  avgWealthScore: number
  totalGrowthPoints: number
}

export function GrowthSummaryPanel({ items, summary }: { items: DailyGrowth[]; summary: GrowthSummary | null }) {
  const rows = [
    ["睡眠", summary?.avgSleepScore ?? 0],
    ["运动", summary?.avgSportScore ?? 0],
    ["阅读", summary?.avgReadingScore ?? 0],
    ["财富", summary?.avgWealthScore ?? 0],
  ] as const

  return (
    <section className="panel">
      <h2>7 天成长</h2>
      <div className="summary-head">
        <b>{summary?.totalGrowthPoints ?? 0}</b>
        <span>{summary?.daysRecorded ?? 0} 天记录</span>
      </div>
      <div className="growth-bars">
        {rows.map(([label, value]) => (
          <div className="growth-bar-row" key={label}>
            <span>{label}</span>
            <div><i style={{ width: `${Math.max(4, value)}%` }} /></div>
            <b>{value}</b>
          </div>
        ))}
      </div>
      <div className="spark-days" aria-label="最近记录日期">
        {items.length === 0 ? <span>暂无记录</span> : items.slice(-7).map((item) => <time key={item.id}>{item.date.slice(5)}</time>)}
      </div>
    </section>
  )
}
