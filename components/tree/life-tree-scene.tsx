import type { TreeRenderData } from "@/lib/life-tree/render"

export function LifeTreeScene({ renderData, isGrowing }: { renderData: TreeRenderData | null; isGrowing: boolean }) {
  const stats = renderData?.stats
  const visual = renderData?.visual
  const elements = renderData?.elements
  const height = renderData?.tree.height ?? 2.16
  const heightScale = clamp(height / 2.4, 0.78, 1.48)
  const crownSize = visual?.crown.size ?? 1
  const crownScale = clamp(crownSize, 0.88, 1.34)
  const leafCount = Math.min(elements?.leaves ?? 88, 150)
  const flowers = Math.min(elements?.flowers ?? 0, 14)
  const fruits = Math.min(elements?.fruits ?? 0, 12)
  const auraOpacity = clamp((stats?.wisdomPower ?? 80) / 360, 0.12, 0.5)
  const rootOpacity = clamp((stats?.rootPower ?? 70) / 150, 0.24, 0.82)
  const branchScale = clamp((stats?.branchPower ?? 70) / 90, 0.86, 1.2)
  const seasonClass = `season-${(renderData?.tree.season ?? "SPRING").toLowerCase()}`

  return (
    <div className={`visual-wrap ${seasonClass} ${isGrowing ? "growing" : ""}`}>
      <div className="mist" />
      <svg viewBox="0 0 640 560" role="img" aria-label="生命树视觉">
        <defs>
          <linearGradient id="life-tree-sky" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#edf7f0" />
            <stop offset="100%" stopColor="#f8fbf4" />
          </linearGradient>
          <linearGradient id="life-tree-trunk" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#9a6a42" />
            <stop offset="54%" stopColor="#7a5437" />
            <stop offset="100%" stopColor="#563b28" />
          </linearGradient>
          <radialGradient id="life-tree-crown" cx="45%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#a7d37a" />
            <stop offset="58%" stopColor="#5fa56b" />
            <stop offset="100%" stopColor="#2f7d52" />
          </radialGradient>
          <radialGradient id="life-tree-aura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#8dc8dc" stopOpacity="0.28" />
            <stop offset="72%" stopColor="#6aa8c8" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#6aa8c8" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect className="scene-sky" x="0" y="0" width="640" height="560" rx="26" />
        <path className="distant-hill hill-one" d="M36 438 C118 392 204 404 274 426 C358 452 435 388 604 428 L604 560 L36 560 Z" />
        <path className="distant-hill hill-two" d="M-28 464 C92 430 185 445 286 464 C414 488 493 438 672 462 L672 560 L-28 560 Z" />
        <ellipse className="aura-glow" cx="320" cy="242" rx="212" ry="178" style={{ opacity: auraOpacity }} />
        <ellipse className="ground" cx="320" cy="502" rx="258" ry="38" />
        <g style={{ opacity: rootOpacity }}>
          {rootPaths.slice(0, elements?.roots ? 5 : 2).map((d) => <path className="root-line" d={d} key={d} />)}
        </g>
        <g transform={`translate(0 ${54 - heightScale * 40}) scale(1 ${heightScale})`}>
          <path className="trunk-shadow" d="M284 500 C294 432 294 378 303 318 C308 279 311 252 302 221 C318 241 332 276 339 318 C349 378 351 432 363 500 Z" />
          <path className="trunk" d="M287 500 C296 431 300 377 309 316 C315 276 319 245 312 218 C326 236 339 276 345 316 C355 378 357 432 368 500 Z" />
          <path className="trunk-highlight" d="M315 485 C316 416 320 354 325 296 C327 270 324 246 319 232" />
        </g>
        <g transform={`translate(320 320) scale(${branchScale}) translate(-320 -320)`}>
          <path className="branch branch-left" d="M323 344 C281 319 248 284 215 238" />
          <path className="branch branch-right" d="M335 334 C382 307 421 267 461 216" />
          <path className="branch branch-top" d="M326 303 C321 266 314 238 295 196" />
          <path className="branch branch-low" d="M328 374 C378 365 414 349 455 318" />
        </g>
        <g className="crown-layer back" transform={`translate(320 248) scale(${crownScale}) translate(-320 -248)`}>
          {leafClusters.slice(0, 6).map((cluster, index) => (
            <path className="crown-blob" d={leafBlobPaths[index % leafBlobPaths.length]} transform={`translate(${cluster[0]} ${cluster[1]}) scale(${cluster[2]}) rotate(${cluster[3]})`} key={`${cluster[0]}-${cluster[1]}`} />
          ))}
        </g>
        <g className="crown-layer front" transform={`translate(320 248) scale(${crownScale}) translate(-320 -248)`}>
          {leafClusters.slice(6).map((cluster, index) => (
            <path className="crown-blob" d={leafBlobPaths[(index + 1) % leafBlobPaths.length]} transform={`translate(${cluster[0]} ${cluster[1]}) scale(${cluster[2]}) rotate(${cluster[3]})`} key={`${cluster[0]}-${cluster[1]}`} />
          ))}
        </g>
        <g className="leaf-texture" transform={`translate(320 248) scale(${crownScale}) translate(-320 -248)`}>
          {Array.from({ length: leafCount }).map((_, index) => {
            const angle = index * 2.399
            const radius = Math.sqrt(index / leafCount) * 144
            const cx = 320 + Math.cos(angle) * radius * 1.12
            const cy = 246 + Math.sin(angle) * radius * 0.76
            return <ellipse className="leaf-dot" cx={cx} cy={cy} rx={2.2 + (index % 4) * 0.28} ry={1.2 + (index % 3) * 0.22} transform={`rotate(${(index * 37) % 180} ${cx} ${cy})`} key={index} />
          })}
        </g>
        <g transform={`translate(320 248) scale(${crownScale}) translate(-320 -248)`}>
          {Array.from({ length: flowers }).map((_, index) => {
            const angle = index * 2.07 + 0.4
            const cx = 320 + Math.cos(angle) * (48 + (index % 4) * 27)
            const cy = 238 + Math.sin(angle) * (36 + (index % 5) * 17)
            return <FlowerMark cx={cx} cy={cy} key={index} />
          })}
        </g>
        <g transform={`translate(320 248) scale(${crownScale}) translate(-320 -248)`}>
          {Array.from({ length: fruits }).map((_, index) => {
            const angle = index * 2.41 + 1.1
            const cx = 320 + Math.cos(angle) * (42 + (index % 5) * 21)
            const cy = 274 + Math.sin(angle) * (28 + (index % 4) * 15)
            return <FruitMark cx={cx} cy={cy} key={index} />
          })}
        </g>
        {(elements?.birds ?? 0) > 0 && <path className="bird" d="M462 160 c10 -13 26 -10 32 1 c-14 -4 -23 2 -32 12 c-8 -10 -18 -16 -32 -12 c8 -12 23 -13 32 -1z" />}
      </svg>
    </div>
  )
}

const rootPaths = [
  "M310 488 C270 510 226 512 180 526",
  "M332 488 C378 514 420 516 468 526",
  "M300 493 C273 530 240 539 204 548",
  "M342 493 C372 532 407 540 446 548",
  "M320 493 C316 522 315 538 314 552",
]

const leafClusters = [
  [242, 266, 1.08, -12], [293, 206, 0.95, 8], [358, 204, 0.9, -8],
  [410, 258, 1.02, 14], [304, 303, 1.05, 4], [358, 302, 1.02, -16],
  [232, 318, 0.82, 10], [318, 246, 1.16, -3], [402, 322, 0.82, -10],
] as const

const leafBlobPaths = [
  "M0 -76 C50 -86 96 -55 106 -10 C119 47 62 83 6 76 C-47 70 -103 38 -104 -14 C-106 -55 -50 -82 0 -76Z",
  "M-2 -70 C44 -78 94 -43 102 8 C111 59 51 89 -4 80 C-58 72 -91 36 -90 -11 C-89 -54 -48 -65 -2 -70Z",
  "M3 -74 C56 -69 91 -32 92 15 C93 62 41 78 -8 78 C-59 79 -102 42 -96 -12 C-91 -58 -47 -80 3 -74Z",
] as const

function FlowerMark({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g className="flower" transform={`translate(${cx} ${cy})`}>
      <circle cx="0" cy="-4" r="3.2" />
      <circle cx="4" cy="0" r="3.2" />
      <circle cx="0" cy="4" r="3.2" />
      <circle cx="-4" cy="0" r="3.2" />
      <circle className="flower-core" cx="0" cy="0" r="2.1" />
    </g>
  )
}

function FruitMark({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g className="fruit" transform={`translate(${cx} ${cy})`}>
      <path d="M0 -2 C6 -8 14 -3 14 6 C14 15 6 20 0 20 C-6 20 -14 15 -14 6 C-14 -3 -6 -8 0 -2Z" />
      <path className="fruit-stem" d="M0 -3 C2 -8 5 -11 9 -13" />
      <ellipse className="fruit-shine" cx="-5" cy="3" rx="3" ry="4" />
    </g>
  )
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}
