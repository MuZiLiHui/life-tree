import type { TreeLog } from "@/lib/life-tree/types"

export function TreeLogTimeline({
  logs,
  title = "生命树日志",
  emptyText = "暂无日志",
}: {
  logs: TreeLog[]
  title?: string
  emptyText?: string
}) {
  return (
    <section className="panel log-panel">
      <h2>{title}</h2>
      <div className="logs">
        {logs.length === 0 ? (
          <div className="empty-log">{emptyText}</div>
        ) : (
          logs.map((log) => (
            <article className={isTreeDiary(log) ? "log-item tree-diary" : "log-item"} key={log.id}>
              <div className="log-title">{log.title}{isTreeDiary(log) ? <span>树灵日记</span> : null}</div>
              {isTreeDiary(log) ? <DiaryMeta log={log} /> : null}
              <div className="log-desc">{log.description}</div>
              <time>{new Date(log.createdAt).toLocaleString("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })}</time>
            </article>
          ))
        )}
      </div>
    </section>
  )
}

function isTreeDiary(log: TreeLog) {
  return log.metadata?.kind === "tree_diary"
}

function DiaryMeta({ log }: { log: TreeLog }) {
  const date = getStringMeta(log, "date")
  const mood = getStringMeta(log, "mood")
  const growthPoints = getNumberMeta(log, "growthPoints")
  const keywords = getStringArrayMeta(log, "keywords")

  if (!date && !mood && growthPoints === undefined && keywords.length === 0) return null

  return (
    <div className="diary-meta" aria-label="日记摘要">
      {date ? <span>{date}</span> : null}
      {mood ? <span>{mood}</span> : null}
      {growthPoints !== undefined ? <span>+{growthPoints} 成长</span> : null}
      {keywords.map((keyword) => <span key={keyword}>{keyword}</span>)}
    </div>
  )
}

function getStringMeta(log: TreeLog, key: string) {
  const value = log.metadata?.[key]
  return typeof value === "string" ? value : undefined
}

function getNumberMeta(log: TreeLog, key: string) {
  const value = log.metadata?.[key]
  return typeof value === "number" ? value : undefined
}

function getStringArrayMeta(log: TreeLog, key: string) {
  const value = log.metadata?.[key]
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []
}
