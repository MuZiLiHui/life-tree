import type { TreeRenderData } from "@/lib/life-tree/render"

export function LifeTreeScene({ renderData, isGrowing }: { renderData: TreeRenderData | null; isGrowing: boolean }) {
  const stats = renderData?.stats
  const elements = renderData?.elements
  const flowerCount = Math.min(elements?.flowers ?? 0, 12)
  const fruitCount = Math.min(elements?.fruits ?? 0, 10)
  const lightCount = Math.round(clamp((stats?.wisdomPower ?? 76) / 8, 8, 18))
  const wisdomGlow = clamp((stats?.wisdomPower ?? 76) / 130, 0.18, 0.82)
  const season = renderData?.tree.season ?? "SUMMER"

  return (
    <div className={`visual-wrap banyan-stage season-${season.toLowerCase()} ${isGrowing ? "growing" : ""}`}>
      <img className="banyan-photo" src="/assets/banyan-tree-auroville.jpg" alt="真实榕树生命树" />
      <div className="banyan-photo-wash" />
      <div className="banyan-paint-layer" />
      <div className="banyan-wisdom-glow" style={{ opacity: wisdomGlow }} />
      <svg className="banyan-overlay" viewBox="0 0 640 560" role="img" aria-label="生命树成长元素">
        <defs>
          <filter id="banyan-soft-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <path className="banyan-canopy-glaze" d="M114 255 C136 168 236 109 343 132 C454 111 550 179 560 266 C531 340 429 368 340 342 C245 372 144 333 114 255Z" />

        <g className="banyan-light-points">
          {Array.from({ length: lightCount }).map((_, index) => {
            const point = canopyPoint(index, lightCount, 170, 0.35)
            return <circle cx={point.x} cy={point.y} r={point.r} key={index} />
          })}
        </g>

        <g className="banyan-flowers">
          {Array.from({ length: flowerCount }).map((_, index) => {
            const point = canopyPoint(index, flowerCount || 1, 154, 0.38, 0.8)
            return <Flower cx={point.x} cy={point.y} key={index} />
          })}
        </g>

        <g className="banyan-fruits">
          {Array.from({ length: fruitCount }).map((_, index) => {
            const point = canopyPoint(index, fruitCount || 1, 146, 0.44, 1.4)
            return <Fruit cx={point.x} cy={point.y + 38} key={index} />
          })}
        </g>

        <g className="banyan-root-glow">
          <path d="M286 492 C244 515 206 523 160 535" />
          <path d="M340 491 C382 516 424 524 478 535" />
          <path d="M313 494 C312 518 312 536 313 552" />
        </g>
      </svg>
      <div className="banyan-vignette" />
      <span className="image-credit">Banyan tree photo: Pinkpanther0, CC BY-SA 4.0</span>
    </div>
  )
}

function Flower({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g className="banyan-flower" transform={`translate(${cx} ${cy})`}>
      <circle cx="0" cy="-4" r="3" />
      <circle cx="4" cy="0" r="3" />
      <circle cx="0" cy="4" r="3" />
      <circle cx="-4" cy="0" r="3" />
      <circle className="core" cx="0" cy="0" r="2" />
    </g>
  )
}

function Fruit({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g className="banyan-fruit" transform={`translate(${cx} ${cy})`}>
      <circle cx="0" cy="0" r="7" />
      <path d="M0 -7 C2 -12 6 -14 10 -15" />
    </g>
  )
}

function canopyPoint(index: number, total: number, radius: number, yScale: number, offset = 0.2) {
  const angle = index * 2.39996 + offset
  const distance = Math.sqrt((index + 1) / (total + 1)) * radius
  return {
    x: 334 + Math.cos(angle) * distance * 1.28,
    y: 226 + Math.sin(angle) * distance * yScale,
    r: 2 + (index % 3) * 0.7,
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}
