"use client"

import { useEffect } from "react"

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Life Tree page error", error)
  }, [error])

  return (
    <main className="system-shell">
      <section className="system-panel error-panel" role="alert">
        <span className="system-tree-mark" aria-hidden="true" />
        <h1>生命树暂时没有回应</h1>
        <p>你的数据没有丢失。请确认 Docker 数据库正在运行，然后重新连接。</p>
        <button type="button" onClick={reset}>重新连接</button>
      </section>
    </main>
  )
}
