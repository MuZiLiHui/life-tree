import type { TreeRenderData } from "@/lib/life-tree/render"

export function TreeSpiritPanel({ renderData }: { renderData: TreeRenderData | null }) {
  if (!renderData?.spirit) return null

  return (
    <section className="spirit-panel" aria-label="树灵回应">
      <b>{renderData.spirit.title}</b>
      <p>{renderData.spirit.message}</p>
    </section>
  )
}
