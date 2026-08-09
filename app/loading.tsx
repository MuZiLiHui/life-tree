export default function Loading() {
  return (
    <main className="system-shell" aria-live="polite" aria-busy="true">
      <section className="system-panel loading-panel">
        <span className="system-tree-mark" aria-hidden="true" />
        <h1>正在唤醒生命树</h1>
        <p>正在连接你的成长记录。</p>
        <div className="system-progress" aria-hidden="true"><i /></div>
      </section>
    </main>
  )
}
