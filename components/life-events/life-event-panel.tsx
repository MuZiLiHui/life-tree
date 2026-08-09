"use client"

import { useState } from "react"
import type { LifeEvent, LifeEventType } from "@/lib/life-tree/types"

const eventOptions: { value: LifeEventType; label: string }[] = [
  { value: "CAREER", label: "事业" },
  { value: "FAMILY", label: "家庭" },
  { value: "EDUCATION", label: "学习" },
  { value: "TRAVEL", label: "旅行" },
  { value: "HEALTH", label: "健康" },
  { value: "WEALTH", label: "财富" },
  { value: "RELATIONSHIP", label: "关系" },
  { value: "ACHIEVEMENT", label: "成就" },
  { value: "OTHER", label: "其他" },
]

export function LifeEventPanel({
  items,
  busy,
  onSubmit,
  onUpdate,
  onDelete,
}: {
  items: LifeEvent[]
  busy: boolean
  onSubmit: (input: { eventType: LifeEventType; title: string; description: string; date: string }) => Promise<void>
  onUpdate: (id: string, input: { eventType: LifeEventType; title: string; description: string; date: string }) => Promise<void>
  onDelete: (id: string) => Promise<void>
}) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [eventType, setEventType] = useState<LifeEventType>("CAREER")
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))

  async function submit() {
    if (editingId) {
      await onUpdate(editingId, { eventType, title, description, date })
    } else {
      await onSubmit({ eventType, title, description, date })
    }
    setEditingId(null)
    setTitle("")
    setDescription("")
  }

  function edit(item: LifeEvent) {
    setEditingId(item.id)
    setEventType(item.eventType)
    setTitle(item.title)
    setDescription(item.description ?? "")
    setDate(item.date)
  }

  function cancelEdit() {
    setEditingId(null)
    setTitle("")
    setDescription("")
    setDate(new Date().toISOString().slice(0, 10))
  }

  return (
    <section className="panel">
      <h2>人生事件</h2>
      <div className="event-form">
        <select value={eventType} onChange={(event) => setEventType(event.target.value as LifeEventType)}>
          {eventOptions.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
        </select>
        <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="事件标题" />
        <textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="简短记录" rows={3} />
        <button className="secondary-button" disabled={busy || !title} type="button" onClick={submit}>
          {busy ? "保存中" : editingId ? "保存修改" : "添加事件"}
        </button>
        {editingId ? <button className="text-button event-cancel" type="button" onClick={cancelEdit}>取消编辑</button> : null}
      </div>

      <div className="event-list">
        {items.length === 0 ? <div className="empty-log">还没有人生事件</div> : items.slice(0, 4).map((item) => (
          <article className="event-item" key={item.id}>
            <b>{item.title}</b>
            <span>{eventOptions.find((option) => option.value === item.eventType)?.label ?? "事件"} · {item.date}</span>
            <div className="event-actions">
              <button type="button" onClick={() => edit(item)}>编辑</button>
              <button type="button" onClick={() => onDelete(item.id)}>删除</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
