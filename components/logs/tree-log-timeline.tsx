import type { TreeLog } from "@/lib/life-tree/types"

export function TreeLogTimeline({ logs }: { logs: TreeLog[] }) {
  return (
    <section className="panel log-panel">
      <h2>生命树日志</h2>
      <div className="logs">
        {logs.length === 0 ? (
          <div className="empty-log">暂无日志</div>
        ) : (
          logs.map((log) => (
            <article className="log-item" key={log.id}>
              <div className="log-title">{log.title}</div>
              <div className="log-desc">{log.description}</div>
              <time>{new Date(log.createdAt).toLocaleString("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })}</time>
            </article>
          ))
        )}
      </div>
    </section>
  )
}
