import type { TreeRenderData } from "@/lib/life-tree/render"

const DISTANT_PINES = [
  { x: 38, y: 344, size: 0.72, opacity: 0.22 },
  { x: 92, y: 328, size: 0.94, opacity: 0.18 },
  { x: 151, y: 360, size: 0.58, opacity: 0.24 },
  { x: 489, y: 350, size: 0.68, opacity: 0.2 },
  { x: 542, y: 320, size: 1.04, opacity: 0.18 },
  { x: 606, y: 356, size: 0.62, opacity: 0.23 },
]

export function LifeTreeScene({ renderData, isGrowing }: { renderData: TreeRenderData | null; isGrowing: boolean }) {
  const stats = renderData?.stats
  const elements = renderData?.elements
  const flowerCount = Math.min(elements?.flowers ?? 0, 12)
  const fruitCount = Math.min(elements?.fruits ?? 0, 10)
  const birdCount = Math.min(elements?.birds ?? 0, 3)
  const lightCount = Math.round(clamp((stats?.wisdomPower ?? 76) / 6, 10, 22))
  const wisdomGlow = clamp((stats?.wisdomPower ?? 76) / 120, 0.28, 0.88)
  const crownScale = clamp(renderData?.visual.crown.size ?? 1, 0.88, 1.12)
  const crownDensity = clamp(renderData?.visual.crown.density ?? 0.72, 0.45, 1)
  const trunkScale = clamp((renderData?.visual.trunk.width ?? 0.42) * 1.45, 0.56, 1.08)
  const branchCount = Math.round(11 + crownDensity * 4)
  const season = renderData?.tree.season ?? "SUMMER"

  return (
    <div className={`visual-wrap pine-stage season-${season.toLowerCase()} ${isGrowing ? "growing" : ""}`}>
      <svg className="pine-scene" viewBox="0 0 640 560" preserveAspectRatio="xMidYMid slice" role="img" aria-label="会随生命数据成长的虚拟松树">
        <defs>
          <linearGradient id="pine-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c8e0d9" />
            <stop offset="0.52" stopColor="#e9e4c8" />
            <stop offset="1" stopColor="#8ca28a" />
          </linearGradient>
          <linearGradient id="pine-ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#718a68" />
            <stop offset="1" stopColor="#344f42" />
          </linearGradient>
          <linearGradient id="pine-trunk" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#4a3f32" />
            <stop offset="0.42" stopColor="#75614a" />
            <stop offset="0.68" stopColor="#5c4b3b" />
            <stop offset="1" stopColor="#382f28" />
          </linearGradient>
          <linearGradient id="pine-needles" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#537f69" />
            <stop offset="0.58" stopColor="#285b4c" />
            <stop offset="1" stopColor="#173f37" />
          </linearGradient>
          <linearGradient id="pine-needles-light" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8aab79" />
            <stop offset="1" stopColor="#3f725b" />
          </linearGradient>
          <radialGradient id="pine-aura">
            <stop offset="0" stopColor="#fff4b5" stopOpacity="0.72" />
            <stop offset="0.48" stopColor="#9dd8d2" stopOpacity="0.25" />
            <stop offset="1" stopColor="#9dd8d2" stopOpacity="0" />
          </radialGradient>
          <filter id="pine-soft-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="pine-shadow" x="-30%" y="-20%" width="160%" height="170%">
            <feDropShadow dx="0" dy="9" stdDeviation="9" floodColor="#18352e" floodOpacity="0.28" />
          </filter>
        </defs>

        <rect width="640" height="560" fill="url(#pine-sky)" />
        <circle className="pine-sun" cx="112" cy="92" r="42" />
        <path className="pine-ridge pine-ridge-back" d="M0 314 C92 253 169 283 245 263 C330 240 418 284 486 254 C545 229 595 250 640 224 L640 420 L0 420Z" />
        <path className="pine-ridge pine-ridge-front" d="M0 357 C75 310 144 331 214 302 C292 270 356 329 427 302 C510 270 568 301 640 272 L640 443 L0 443Z" />

        <g className="pine-distant-forest">
          {DISTANT_PINES.map((tree, index) => <DistantPine key={index} {...tree} />)}
        </g>
        <path className="pine-mist pine-mist-one" d="M-20 334 C102 297 191 342 288 319 C392 294 503 320 662 284" />
        <path className="pine-mist pine-mist-two" d="M-30 386 C104 350 207 392 318 367 C423 344 528 368 672 340" />
        <path className="pine-ground" d="M0 436 C105 411 212 430 319 420 C427 410 528 420 640 396 L640 560 L0 560Z" />
        <ellipse className="pine-ground-shadow" cx="320" cy="503" rx="155" ry="24" />

        <g className="pine-aura" style={{ opacity: wisdomGlow }}>
          <ellipse cx="320" cy="292" rx="222" ry="246" fill="url(#pine-aura)" />
        </g>

        <g className="pine-root-light">
          <path d="M306 483 C260 501 220 510 165 518" />
          <path d="M334 483 C377 502 424 510 482 519" />
          <path d="M318 486 C318 510 317 528 318 548" />
        </g>

        <g className="pine-tree" filter="url(#pine-shadow)" transform={`translate(320 492) scale(${crownScale}) translate(-320 -492)`}>
          <g className="pine-trunk" transform={`translate(320 0) scale(${trunkScale} 1) translate(-320 0)`}>
            <path d="M304 493 C308 422 310 330 314 245 C316 220 324 220 327 245 C331 331 333 421 338 493Z" fill="url(#pine-trunk)" />
            <path className="pine-bark-light" d="M317 478 C319 391 316 303 320 238" />
            <path className="pine-bark-mark" d="M309 420 L325 406 M311 362 L326 348 M313 300 L326 286 M314 240 L325 227" />
          </g>

          <g className="pine-branches" style={{ opacity: 0.72 + crownDensity * 0.28 }}>
            {Array.from({ length: branchCount }).map((_, index) => {
              const progress = index / Math.max(branchCount - 1, 1)
              const y = 164 + progress * 274
              const width = 31 + Math.pow(progress, 0.82) * 177 + Math.sin(index * 1.7) * 5
              return <PineTier key={index} y={y} width={width} index={index} />
            })}
            <path className="pine-crown-tip" d="M320 108 C308 151 299 178 280 207 C299 195 310 192 320 188 C330 193 342 197 361 208 C342 179 332 151 320 108Z" />
          </g>
        </g>

        <g className="pine-light-points">
          {Array.from({ length: lightCount }).map((_, index) => {
            const point = pinePoint(index, lightCount, 0.28)
            return <circle cx={point.x} cy={point.y} r={point.r} key={index} />
          })}
        </g>

        <g className="pine-buds">
          {Array.from({ length: flowerCount }).map((_, index) => {
            const point = pinePoint(index, flowerCount || 1, 1.15)
            return <Bud cx={point.x} cy={point.y} key={index} />
          })}
        </g>

        <g className="pine-cones">
          {Array.from({ length: fruitCount }).map((_, index) => {
            const point = pinePoint(index, fruitCount || 1, 2.05)
            return <PineCone cx={point.x} cy={point.y + 12} key={index} />
          })}
        </g>

        <g className="pine-birds">
          {Array.from({ length: birdCount }).map((_, index) => (
            <path key={index} transform={`translate(${470 + index * 34} ${112 + (index % 2) * 24}) scale(${0.8 + index * 0.12})`} d="M-11 2 Q-5 -5 0 1 Q5 -5 11 2" />
          ))}
        </g>

        <g className="pine-snow">
          {Array.from({ length: 7 }).map((_, index) => {
            const y = 208 + index * 36
            const width = 58 + index * 18
            return <path key={index} d={`M${320 - width} ${y + 13} Q320 ${y + 25} ${320 + width} ${y + 12}`} />
          })}
        </g>
      </svg>
      <div className="pine-vignette" />
    </div>
  )
}

function PineTier({ y, width, index }: { y: number; width: number; index: number }) {
  const depth = 26 + width * 0.1
  const lean = Math.sin(index * 2.13) * 4
  const leftWidth = width * (0.9 + Math.sin(index * 1.37) * 0.09)
  const rightWidth = width * (0.91 + Math.cos(index * 1.61) * 0.1)
  const left = 320 - leftWidth
  const right = 320 + rightWidth
  const leftDrop = depth + 3 + (index % 3) * 3
  const rightDrop = depth + 2 + ((index + 1) % 3) * 3
  const backPath = `M${320 + lean * 0.2} ${y - 10} C${300 - leftWidth * 0.12} ${y + 2}, ${left + leftWidth * 0.28} ${y + 8}, ${left} ${y + leftDrop} C${left + leftWidth * 0.34} ${y + leftDrop - 1}, ${291 + lean} ${y + depth + 8}, 320 ${y + depth + 13} C${349 + lean} ${y + depth + 8}, ${right - rightWidth * 0.34} ${y + rightDrop - 1}, ${right} ${y + rightDrop} C${right - rightWidth * 0.28} ${y + 8}, ${340 + rightWidth * 0.12} ${y + 2}, ${320 + lean * 0.2} ${y - 10}Z`
  const frontPath = `M${320 + lean * 0.35} ${y + 3} C298 ${y + 13}, ${left + leftWidth * 0.22} ${y + 18}, ${left + leftWidth * 0.08 + lean} ${y + leftDrop + 4} C${left + leftWidth * 0.43} ${y + leftDrop}, ${293 + lean} ${y + depth + 16}, 320 ${y + depth + 18} C${347 + lean} ${y + depth + 15}, ${right - rightWidth * 0.42} ${y + rightDrop}, ${right - rightWidth * 0.07 + lean} ${y + rightDrop + 5} C${right - rightWidth * 0.23} ${y + 18}, 342 ${y + 13}, ${320 + lean * 0.35} ${y + 3}Z`

  return (
    <g className={`pine-tier pine-tier-${index % 3}`}>
      <path className="pine-tier-back" d={backPath} />
      {index > 2 ? <path className="pine-branch-line" d={`M320 ${y + 10} Q270 ${y + 18} ${left + 7} ${y + leftDrop} M320 ${y + 10} Q370 ${y + 18} ${right - 7} ${y + rightDrop}`} /> : null}
      <path className="pine-tier-front" d={frontPath} />
      <path className="pine-needle-detail" d={`M${left + leftWidth * 0.28} ${y + leftDrop - 2} l18 -17 M${left + leftWidth * 0.46} ${y + leftDrop + 3} l16 -19 M${right - rightWidth * 0.28} ${y + rightDrop - 2} l-18 -17 M${right - rightWidth * 0.46} ${y + rightDrop + 3} l-16 -19`} />
      <path className="pine-tip-needles" d={`M${left + 2} ${y + leftDrop} l17 -11 M${left + 5} ${y + leftDrop + 1} l20 1 M${left + 8} ${y + leftDrop + 2} l15 10 M${right - 2} ${y + rightDrop} l-17 -11 M${right - 5} ${y + rightDrop + 1} l-20 1 M${right - 8} ${y + rightDrop + 2} l-15 10`} />
    </g>
  )
}

function DistantPine({ x, y, size, opacity }: { x: number; y: number; size: number; opacity: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      <path d="M0 -126 L-23 -72 L-10 -76 L-42 -20 L-18 -28 L-56 30 L0 18 L56 30 L18 -28 L42 -20 L10 -76 L23 -72Z" />
      <rect x="-4" y="14" width="8" height="34" rx="2" />
    </g>
  )
}

function Bud({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g className="pine-bud" transform={`translate(${cx} ${cy}) scale(.72)`}>
      <circle cx="0" cy="0" r="5" />
      <circle className="pine-bud-core" cx="0" cy="0" r="2" />
    </g>
  )
}

function PineCone({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g className="pine-cone" transform={`translate(${cx} ${cy}) scale(.58)`}>
      <path d="M0 -8 C7 -6 8 1 5 8 C3 13 -3 13 -5 8 C-8 1 -7 -6 0 -8Z" />
      <path className="pine-cone-scales" d="M-4 -2 L4 2 M-5 3 L4 7 M-3 8 L2 10" />
      <path className="pine-cone-stem" d="M0 -8 L3 -13" />
    </g>
  )
}

function pinePoint(index: number, total: number, offset: number) {
  const progress = (index + 1) / (total + 1)
  const y = 154 + progress * 278
  const halfWidth = 26 + progress * 174
  const direction = index % 2 === 0 ? -1 : 1
  const spread = 0.34 + ((index * 47) % 53) / 100
  return {
    x: 320 + direction * halfWidth * spread + Math.sin(index * 1.9 + offset) * 8,
    y: y + Math.cos(index * 2.2 + offset) * 8,
    r: 1.5 + (index % 3) * 0.45,
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}
