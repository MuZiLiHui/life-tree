import type { TreeRenderData } from "@/lib/life-tree/render"

export function LifeTreeScene({ renderData, isGrowing }: { renderData: TreeRenderData | null; isGrowing: boolean }) {
  const stats = renderData?.stats
  const elements = renderData?.elements
  const height = renderData?.tree.height ?? 2.16
  const heightScale = clamp(height / 2.4, 0.8, 1.42)
  const crownScale = clamp((stats?.branchPower ?? 70) / 82, 0.88, 1.24)
  const leafCount = Math.min(elements?.leaves ?? 96, 132)
  const fruitCount = Math.min(elements?.fruits ?? 0, 12)
  const flowerCount = Math.min(elements?.flowers ?? 0, 12)
  const rootOpacity = clamp((stats?.rootPower ?? 70) / 130, 0.36, 0.92)
  const glowOpacity = clamp((stats?.wisdomPower ?? 80) / 150, 0.32, 0.92)
  const rings = [
    { label: "root", color: "#ff2d55", value: stats?.rootPower ?? 70, radius: 212, width: 14, dashOffset: 0 },
    { label: "branch", color: "#a3ff12", value: stats?.branchPower ?? 70, radius: 190, width: 13, dashOffset: 36 },
    { label: "wisdom", color: "#00d4ff", value: stats?.wisdomPower ?? 70, radius: 168, width: 12, dashOffset: 74 },
  ]

  return (
    <div className={`visual-wrap fitness-stage ${isGrowing ? "growing" : ""}`}>
      <svg viewBox="0 0 640 560" role="img" aria-label="Apple Fitness 风格生命树视觉">
        <defs>
          <radialGradient id="fitness-bg" cx="50%" cy="46%" r="68%">
            <stop offset="0%" stopColor="#21362d" />
            <stop offset="52%" stopColor="#111a18" />
            <stop offset="100%" stopColor="#050706" />
          </radialGradient>
          <linearGradient id="fitness-trunk" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#d5ff55" />
            <stop offset="46%" stopColor="#36f5a6" />
            <stop offset="100%" stopColor="#00d4ff" />
          </linearGradient>
          <filter id="fitness-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="soft-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="12" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect className="fitness-bg" x="0" y="0" width="640" height="560" rx="32" />
        <g className="fitness-grid">
          {Array.from({ length: 9 }).map((_, index) => <line x1={80 + index * 60} y1="72" x2={80 + index * 60} y2="500" key={`v-${index}`} />)}
          {Array.from({ length: 7 }).map((_, index) => <line x1="76" y1={98 + index * 58} x2="564" y2={98 + index * 58} key={`h-${index}`} />)}
        </g>

        <g className="fitness-rings" transform="translate(320 276) rotate(-92)">
          {rings.map((ring) => (
            <g key={ring.label}>
              <circle className="fitness-ring-track" r={ring.radius} />
              <circle
                className="fitness-ring"
                r={ring.radius}
                stroke={ring.color}
                strokeWidth={ring.width}
                strokeDasharray={`${arcLength(ring.radius, ring.value)} ${arcLength(ring.radius, 100)}`}
                strokeDashoffset={-ring.dashOffset}
              />
            </g>
          ))}
        </g>

        <ellipse className="fitness-ground" cx="320" cy="486" rx="176" ry="28" />
        <g className="fitness-roots" style={{ opacity: rootOpacity }}>
          {rootPaths.map((d) => <path d={d} key={d} />)}
        </g>

        <g className="fitness-tree" transform={`translate(0 ${58 - heightScale * 42}) scale(1 ${heightScale})`}>
          <path className="fitness-trunk-glow" d="M320 484 C322 420 319 368 318 324 C317 274 332 240 348 202" />
          <path className="fitness-trunk" d="M320 484 C322 420 319 368 318 324 C317 274 332 240 348 202" />
          <path className="fitness-trunk alt" d="M320 438 C302 386 285 345 260 304 C239 270 224 240 218 206" />
          <path className="fitness-trunk alt" d="M322 388 C356 352 390 318 421 270 C437 246 452 224 472 200" />
          <path className="fitness-trunk fine" d="M318 335 C303 300 292 260 293 222" />
          <path className="fitness-trunk fine" d="M326 330 C360 302 381 278 392 240" />
        </g>

        <g className="energy-crown" transform={`translate(320 242) scale(${crownScale}) translate(-320 -242)`} style={{ opacity: glowOpacity }}>
          {Array.from({ length: leafCount }).map((_, index) => {
            const point = energyPoint(index, leafCount)
            return <EnergyLeaf {...point} key={index} />
          })}
        </g>

        <g className="fitness-events" transform={`translate(320 242) scale(${crownScale}) translate(-320 -242)`}>
          {Array.from({ length: flowerCount }).map((_, index) => {
            const point = orbitPoint(index, flowerCount || 1, 78, 0.72, 0.5)
            return <circle className="fitness-flower" cx={point.x} cy={point.y} r="5" key={index} />
          })}
          {Array.from({ length: fruitCount }).map((_, index) => {
            const point = orbitPoint(index, fruitCount || 1, 98, 0.62, 1.2)
            return <circle className="fitness-fruit" cx={point.x} cy={point.y + 18} r="7" key={index} />
          })}
        </g>

        {(elements?.birds ?? 0) > 0 && <path className="fitness-bird" d="M474 166 c10 -13 28 -10 34 2 c-15 -4 -25 2 -34 13 c-9 -11 -20 -17 -35 -13 c8 -13 25 -14 35 -2z" />}
      </svg>
    </div>
  )
}

function EnergyLeaf({ x, y, rx, ry, rotate, color }: ReturnType<typeof energyPoint>) {
  return <ellipse className="energy-leaf" cx={x} cy={y} rx={rx} ry={ry} fill={color} transform={`rotate(${rotate} ${x} ${y})`} />
}

const rootPaths = [
  "M320 480 C282 500 246 506 202 522",
  "M320 480 C362 502 404 508 452 522",
  "M318 482 C300 518 280 532 248 544",
  "M323 482 C346 518 374 534 410 544",
]

const energyColors = ["#ff2d55", "#ff9f0a", "#d5ff3f", "#30d158", "#00d4ff", "#64d2ff"]

function energyPoint(index: number, total: number) {
  const angle = index * 2.39996
  const radius = Math.sqrt(index / total) * 142
  const x = 320 + Math.cos(angle) * radius * 1.1
  const y = 238 + Math.sin(angle) * radius * 0.78

  return {
    x,
    y,
    rx: 5 + (index % 5) * 0.8,
    ry: 2 + (index % 4) * 0.45,
    rotate: (index * 41) % 180,
    color: energyColors[index % energyColors.length],
  }
}

function orbitPoint(index: number, total: number, radius: number, yScale: number, offset: number) {
  const angle = (index / total) * Math.PI * 2 + offset
  return {
    x: 320 + Math.cos(angle) * radius,
    y: 238 + Math.sin(angle) * radius * yScale,
  }
}

function arcLength(radius: number, percent: number) {
  return (2 * Math.PI * radius * clamp(percent, 0, 100)) / 100
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}
