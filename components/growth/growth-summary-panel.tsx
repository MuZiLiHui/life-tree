import type { DailyGrowth, GrowthSummary } from "@/lib/life-tree/types"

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
        <span>{summary?.daysRecorded ?? 0}/7 天记录</span>
      </div>
      <div className="weekly-insight">
        <p>{summary?.statusText ?? "本周还没有记录，生命树正在等第一份生活能量。"}</p>
        <div className="weekly-metrics">
          <span><b>{summary?.currentStreak ?? 0}</b> 连续</span>
          <span><b>{summary?.coverageRate ?? 0}%</b> 覆盖</span>
          <span><b>{summary?.bestDay?.date.slice(5) ?? "--"}</b> 最佳</span>
        </div>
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
      <div className="weekly-focus">
        <span>本周薄弱项</span>
        <b>{summary?.weakestDimension.label ?? "--"}</b>
        <small>{summary?.recommendation ?? "先完成一次记录，让生命树开始形成趋势。"}</small>
      </div>
      <div className="spark-days" aria-label="最近记录日期">
        {items.length === 0 ? <span>暂无记录</span> : items.slice(-7).map((item) => <time key={item.id}>{item.date.slice(5)}</time>)}
      </div>
    </section>
  )
}
