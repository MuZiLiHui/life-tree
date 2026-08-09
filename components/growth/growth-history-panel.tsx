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
  return (
    <section className="panel">
      <h2>成长历史</h2>
      <label className="history-date-row">
        <span>日期</span>
        <input type="date" value={selectedDate} onChange={(event) => onSelectDate(event.target.value)} />
      </label>
      <div className="history-list">
        {items.length === 0 ? <div className="empty-log">暂无历史记录</div> : items.slice(-7).reverse().map((item) => (
          <button className={item.date === selectedDate ? "active" : ""} type="button" key={item.id} onClick={() => onSelectDate(item.date)}>
            <span>{item.date}</span>
            <b>{item.growthPoints}</b>
          </button>
        ))}
      </div>
    </section>
  )
}
