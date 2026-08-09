import type { TreeRenderData } from "@/lib/life-tree/render"

export function TreeHUD({
  renderData,
  loading,
  statusText,
}: {
  renderData: TreeRenderData | null
  loading: boolean
  statusText: string
}) {
  return (
    <div className="topbar">
      <div>
        <h1>{renderData?.tree.name ?? "Life Tree"}</h1>
        <div className="subline">
          {loading || !renderData
            ? "正在加载生命树"
            : `${renderData.tree.age} 岁 · ${renderData.tree.ageStageName}阶段 · ${renderData.tree.seasonName}`}
        </div>
      </div>
      <div className="status-row">
        <span>{renderData?.tree.stateName ?? "--"}</span>
        <span>{renderData ? `${renderData.tree.height.toFixed(3)} m` : "--"}</span>
        <span>{statusText}</span>
      </div>
    </div>
  )
}
