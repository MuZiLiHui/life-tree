import type { TreeRenderData } from "@/lib/life-tree/render"

export function LifeTreeScene({ renderData, isGrowing }: { renderData: TreeRenderData | null; isGrowing: boolean }) {
  const stats = renderData?.stats
  const elements = renderData?.elements
  const height = renderData?.tree.height ?? 2.16
  const heightScale = clamp(height / 2.4, 0.78, 1.42)
  const crownScale = clamp((stats?.branchPower ?? 72) / 82, 0.9, 1.26)
  const leafCount = Math.min(elements?.leaves ?? 96, 140)
  const flowerCount = Math.min(elements?.flowers ?? 0, 14)
  const fruitCount = Math.min(elements?.fruits ?? 0, 12)
  const rootOpacity = clamp((stats?.rootPower ?? 70) / 140, 0.26, 0.86)
  const lightCount = Math.round(clamp((stats?.wisdomPower ?? 76) / 8, 8, 18))
  const wisdomGlow = clamp((stats?.wisdomPower ?? 76) / 130, 0.18, 0.86)
  const palette = seasonPalette(renderData?.tree.season ?? "SUMMER")

  return (
    <div className={`visual-wrap storybook-stage ${isGrowing ? "growing" : ""}`}>
      <svg viewBox="0 0 640 560" role="img" aria-label="治愈手绘风生命树视觉">
        <defs>
          <linearGradient id="storybook-sky" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={palette.skyTop} />
            <stop offset="54%" stopColor={palette.skyMid} />
            <stop offset="100%" stopColor={palette.skyLow} />
          </linearGradient>
          <radialGradient id="storybook-sun" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff7b2" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#fff7b2" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="storybook-aura" cx="50%" cy="42%" r="58%">
            <stop offset="0%" stopColor="#fff6b7" stopOpacity={wisdomGlow} />
            <stop offset="62%" stopColor="#b8d9f0" stopOpacity={wisdomGlow * 0.32} />
            <stop offset="100%" stopColor="#b8d9f0" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="storybook-trunk" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#a66b3f" />
            <stop offset="58%" stopColor="#7b5538" />
            <stop offset="100%" stopColor="#543926" />
          </linearGradient>
          <radialGradient id="storybook-leaf" cx="42%" cy="30%" r="78%">
            <stop offset="0%" stopColor={palette.leafLight} />
            <stop offset="48%" stopColor={palette.leafMid} />
            <stop offset="100%" stopColor={palette.leafDark} />
          </radialGradient>
          <filter id="paper-grain" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="7" />
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncA type="table" tableValues="0 0.035" />
            </feComponentTransfer>
          </filter>
          <filter id="paint-soft" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="1.2" />
          </filter>
          <filter id="warm-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect className="storybook-sky" x="0" y="0" width="640" height="560" rx="28" />
        <rect className="storybook-paper-grain" x="0" y="0" width="640" height="560" rx="28" />
        <circle className="storybook-sun" cx="500" cy="108" r="84" />
        <circle className="storybook-aura" cx="320" cy="252" r="210" />
        <g className="storybook-air">
          {airMotes.map((mote) => <circle cx={mote.x} cy={mote.y} r={mote.r} key={`${mote.x}-${mote.y}`} />)}
        </g>
        <g className="storybook-clouds">
          <Cloud x={116} y={102} scale={0.82} />
          <Cloud x={472} y={172} scale={0.62} />
        </g>
        <path className="storybook-mountain far" d="M-20 337 C64 266 111 289 158 332 C213 263 286 252 344 337 C406 281 479 278 553 340 C604 321 642 319 680 342 L680 430 L-20 430 Z" />
        <path className="storybook-mountain near" d="M-28 371 C70 316 145 326 230 372 C308 312 378 314 458 372 C538 328 602 330 674 374 L674 438 L-28 438 Z" />
        <path className="storybook-hill back" d="M-34 408 C88 352 188 374 288 409 C394 446 472 378 674 412 L674 560 L-34 560 Z" />
        <path className="storybook-hill front" d="M-44 456 C94 409 204 430 320 460 C444 492 515 438 684 454 L684 560 L-44 560 Z" />
        <path className="storybook-path" d="M297 560 C300 525 306 509 320 495 C337 512 353 530 365 560 Z" />
        <g className="storybook-meadow-lines">
          {meadowStrokes.map((stroke) => <path d={stroke} key={stroke} />)}
        </g>
        <g className="storybook-ground-details">
          {grassTufts.map((tuft) => <GrassTuft x={tuft.x} y={tuft.y} scale={tuft.scale} key={`${tuft.x}-${tuft.y}`} />)}
          {Array.from({ length: Math.min(flowerCount + 4, 16) }).map((_, index) => {
            const point = groundFlowerPoint(index)
            return <GroundFlower x={point.x} y={point.y} color={palette.accent} key={index} />
          })}
        </g>
        <ellipse className="storybook-shadow" cx="320" cy="502" rx="210" ry="28" />

        <g className="storybook-roots" style={{ opacity: rootOpacity }}>
          {rootPaths.map((d) => <path d={d} key={d} />)}
        </g>

        <g className="storybook-branches" transform={`translate(0 ${54 - heightScale * 40}) scale(1 ${heightScale})`}>
          <path className="storybook-trunk shadow" d="M284 500 C294 430 300 372 307 322 C313 275 318 238 309 204 C329 232 343 274 349 322 C358 392 360 442 372 500 Z" />
          <path className="storybook-trunk" d="M290 500 C300 430 305 372 313 322 C319 275 322 238 316 207 C332 231 346 274 352 322 C362 392 364 442 376 500 Z" />
          <path className="storybook-bark" d="M319 480 C321 410 325 346 331 290 C334 258 329 231 321 214" />
          <path className="storybook-bark soft" d="M303 462 C310 420 309 379 316 338 C320 312 320 281 315 252" />
          <path className="storybook-bark dark" d="M352 480 C344 433 345 389 340 340 C337 306 332 260 320 220" />
          <path className="storybook-branch thick" d="M326 344 C283 316 250 281 216 238" />
          <path className="storybook-branch thick" d="M338 330 C386 304 424 264 462 214" />
          <path className="storybook-branch mid" d="M327 304 C318 264 307 232 286 192" />
          <path className="storybook-branch thin" d="M332 375 C378 365 417 346 458 314" />
        </g>

        <g className="storybook-crown" transform={`translate(320 246) scale(${crownScale}) translate(-320 -246)`}>
          <path className="storybook-crown-shadow" d="M150 294 C183 374 278 404 382 377 C476 354 518 287 493 214 C516 284 466 357 376 387 C278 419 183 383 150 294Z" />
          <path className="storybook-crown-base" d="M166 285 C149 230 181 187 232 181 C250 125 319 103 368 141 C421 135 465 174 470 224 C521 247 514 315 462 340 C432 390 353 401 319 361 C272 392 198 361 199 313 C183 310 171 300 166 285Z" />
          <g className="storybook-inner-branches">
            {innerBranchPaths.map((d) => <path d={d} key={d} />)}
          </g>
          {crownClusters.map((cluster, index) => <CrownCluster cluster={cluster} key={index} />)}
          <g className="storybook-leaf-veins">
            {leafVeins.map((d) => <path d={d} key={d} />)}
          </g>
          {Array.from({ length: leafCount }).map((_, index) => {
            const point = leafPoint(index, leafCount)
            return <LeafFleck point={point} key={index} />
          })}
        </g>

        <g className="storybook-assets" transform={`translate(320 246) scale(${crownScale}) translate(-320 -246)`}>
          {Array.from({ length: flowerCount }).map((_, index) => {
            const point = orbitPoint(index, flowerCount || 1, 82, 0.68, 0.35)
            return <Flower cx={point.x} cy={point.y} key={index} />
          })}
          {Array.from({ length: fruitCount }).map((_, index) => {
            const point = orbitPoint(index, fruitCount || 1, 98, 0.6, 1.1)
            return <Fruit cx={point.x} cy={point.y + 22} key={index} />
          })}
        </g>

        <g className="storybook-lights">
          {Array.from({ length: lightCount }).map((_, index) => {
            const point = lightPoint(index, lightCount)
            return <circle cx={point.x} cy={point.y} r={point.r} key={index} />
          })}
        </g>

        <g className="storybook-season-drift">
          {seasonDrift.map((item) => <ellipse cx={item.x} cy={item.y} rx={item.rx} ry={item.ry} transform={`rotate(${item.rotate} ${item.x} ${item.y})`} key={`${item.x}-${item.y}`} />)}
        </g>

        {(elements?.birds ?? 0) > 0 && <path className="storybook-bird" d="M470 154 c10 -12 25 -9 31 2 c-13 -4 -22 2 -31 12 c-8 -10 -18 -16 -31 -12 c7 -12 22 -13 31 -2z" />}
      </svg>
    </div>
  )
}

function GrassTuft({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g className="storybook-grass-tuft" transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M0 0 C-6 -14 -4 -24 2 -34" />
      <path d="M5 0 C7 -16 13 -24 24 -30" />
      <path d="M-4 0 C-16 -10 -22 -17 -27 -28" />
    </g>
  )
}

function GroundFlower({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g className="storybook-ground-flower" transform={`translate(${x} ${y})`} style={{ color }}>
      <path d="M0 8 C1 0 1 -6 0 -12" />
      <circle cx="0" cy="-14" r="3" />
      <circle cx="4" cy="-11" r="2.5" />
      <circle cx="-4" cy="-11" r="2.5" />
    </g>
  )
}

function CrownCluster({ cluster }: { cluster: CrownClusterData }) {
  const shape = crownClusterShapes[cluster.shape]

  return (
    <g className={`storybook-leaf-cluster tone-${cluster.tone}`} transform={`translate(${cluster.x} ${cluster.y}) rotate(${cluster.rotate}) scale(${cluster.scale})`}>
      <path d={shape} />
    </g>
  )
}

function LeafFleck({ point }: { point: ReturnType<typeof leafPoint> }) {
  return (
    <path
      className={`storybook-leaf-fleck tone-${point.tone}`}
      d="M0 -4 C4 -3 7 0 7 3 C3 5 -2 4 -6 1 C-4 -2 -2 -3 0 -4Z"
      transform={`translate(${point.x} ${point.y}) rotate(${point.rotate}) scale(${point.scale})`}
    />
  )
}

function Cloud({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="16" rx="44" ry="18" />
      <ellipse cx="34" cy="12" rx="38" ry="20" />
      <ellipse cx="-30" cy="9" rx="28" ry="16" />
    </g>
  )
}

function Flower({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g className="storybook-flower" transform={`translate(${cx} ${cy})`}>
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
    <g className="storybook-fruit" transform={`translate(${cx} ${cy})`}>
      <circle cx="0" cy="0" r="7" />
      <path d="M0 -7 C2 -12 6 -14 10 -15" />
    </g>
  )
}

const rootPaths = [
  "M310 488 C270 510 226 512 180 526",
  "M332 488 C378 514 420 516 468 526",
  "M300 493 C273 530 240 539 204 548",
  "M342 493 C372 532 407 540 446 548",
]

const meadowStrokes = [
  "M70 501 C103 491 128 493 151 505",
  "M458 505 C501 492 538 495 574 510",
  "M104 532 C145 521 180 523 214 536",
  "M420 535 C456 522 500 525 545 538",
  "M43 464 C75 455 105 457 132 469",
  "M508 466 C540 457 573 460 607 472",
]

const leafVeins = [
  "M230 238 C277 214 336 211 386 231",
  "M204 291 C264 265 339 264 420 289",
  "M282 172 C315 214 341 261 354 317",
  "M436 234 C397 260 368 296 347 342",
  "M186 274 C220 286 250 307 276 337",
]

const innerBranchPaths = [
  "M322 329 C282 297 246 267 205 222",
  "M334 320 C379 294 421 258 464 207",
  "M320 296 C314 254 301 219 279 178",
  "M338 358 C382 346 421 325 461 293",
]

const airMotes = [
  { x: 102, y: 172, r: 1.6 },
  { x: 152, y: 246, r: 1.2 },
  { x: 218, y: 124, r: 1.5 },
  { x: 432, y: 118, r: 1.2 },
  { x: 516, y: 238, r: 1.7 },
  { x: 555, y: 324, r: 1.1 },
  { x: 86, y: 326, r: 1.3 },
]

const grassTufts = [
  { x: 74, y: 531, scale: 0.78 },
  { x: 126, y: 515, scale: 0.62 },
  { x: 190, y: 543, scale: 0.7 },
  { x: 452, y: 531, scale: 0.72 },
  { x: 520, y: 517, scale: 0.64 },
  { x: 586, y: 542, scale: 0.76 },
]

const seasonDrift = [
  { x: 176, y: 210, rx: 4.8, ry: 2.1, rotate: -24 },
  { x: 482, y: 255, rx: 4.2, ry: 1.9, rotate: 28 },
  { x: 217, y: 383, rx: 4.6, ry: 2, rotate: 18 },
  { x: 431, y: 399, rx: 4, ry: 1.8, rotate: -18 },
]

type CrownClusterData = {
  x: number
  y: number
  scale: number
  rotate: number
  shape: 0 | 1 | 2
  tone: 0 | 1 | 2 | 3
}

const crownClusterShapes = [
  "M-54 -5 C-62 -28 -43 -48 -19 -47 C-9 -69 24 -70 34 -47 C58 -48 75 -25 63 -4 C82 17 59 48 31 39 C16 62 -22 57 -29 33 C-55 42 -77 18 -54 -5Z",
  "M-46 -9 C-55 -31 -31 -54 -8 -42 C2 -65 35 -55 35 -32 C62 -35 72 -5 53 10 C64 35 31 52 13 34 C-2 57 -38 43 -34 19 C-58 17 -66 -9 -46 -9Z",
  "M-57 2 C-75 -20 -56 -46 -29 -41 C-23 -64 10 -66 21 -43 C47 -58 72 -30 58 -5 C78 12 61 44 33 36 C22 61 -15 60 -25 35 C-52 46 -78 22 -57 2Z",
] as const

const crownClusters: CrownClusterData[] = [
  { x: 320, y: 154, scale: 0.88, rotate: -2, shape: 2, tone: 0 },
  { x: 270, y: 188, scale: 0.92, rotate: -10, shape: 1, tone: 1 },
  { x: 368, y: 190, scale: 0.94, rotate: 8, shape: 0, tone: 0 },
  { x: 225, y: 235, scale: 0.96, rotate: -9, shape: 0, tone: 2 },
  { x: 308, y: 232, scale: 1.12, rotate: 3, shape: 2, tone: 0 },
  { x: 410, y: 235, scale: 0.96, rotate: 10, shape: 1, tone: 1 },
  { x: 196, y: 287, scale: 0.78, rotate: 8, shape: 1, tone: 2 },
  { x: 270, y: 286, scale: 1.02, rotate: 5, shape: 2, tone: 3 },
  { x: 350, y: 286, scale: 1.08, rotate: -5, shape: 0, tone: 0 },
  { x: 441, y: 286, scale: 0.8, rotate: -8, shape: 2, tone: 2 },
  { x: 252, y: 334, scale: 0.78, rotate: 12, shape: 0, tone: 3 },
  { x: 326, y: 340, scale: 0.92, rotate: -2, shape: 1, tone: 1 },
  { x: 395, y: 333, scale: 0.78, rotate: -12, shape: 2, tone: 3 },
]

function leafPoint(index: number, total: number) {
  const angle = index * 2.39996
  const radius = Math.sqrt(index / total) * 134
  const x = 320 + Math.cos(angle) * radius * 0.98
  const y = 260 + Math.sin(angle) * radius * 0.68
  return {
    x,
    y,
    rotate: (index * 37) % 180,
    scale: 0.48 + (index % 5) * 0.08,
    tone: index % 4,
  }
}

function orbitPoint(index: number, total: number, radius: number, yScale: number, offset: number) {
  const angle = (index / total) * Math.PI * 2 + offset
  return {
    x: 320 + Math.cos(angle) * radius,
    y: 246 + Math.sin(angle) * radius * yScale,
  }
}

function lightPoint(index: number, total: number) {
  const angle = index * 2.18 + 0.4
  const radius = 118 + (index % 5) * 18
  return {
    x: 320 + Math.cos(angle) * radius * 1.12,
    y: 250 + Math.sin(angle) * radius * 0.76,
    r: 1.8 + (index % 3) * 0.7,
  }
}

function groundFlowerPoint(index: number) {
  const leftSide = index % 2 === 0
  const base = leftSide ? 74 : 462
  const spread = (index * 37) % 118
  return {
    x: base + spread,
    y: 512 + ((index * 19) % 34),
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

function seasonPalette(season: TreeRenderData["tree"]["season"]) {
  const palettes: Record<TreeRenderData["tree"]["season"], {
    skyTop: string
    skyMid: string
    skyLow: string
    leafLight: string
    leafMid: string
    leafDark: string
    accent: string
  }> = {
    SPRING: {
      skyTop: "#c5e8eb",
      skyMid: "#f3ead0",
      skyLow: "#fff2dc",
      leafLight: "#e7efaa",
      leafMid: "#a6cd75",
      leafDark: "#5f9658",
      accent: "#e9959f",
    },
    SUMMER: {
      skyTop: "#bfe3ee",
      skyMid: "#f4edd3",
      skyLow: "#f8f4df",
      leafLight: "#d7eaa5",
      leafMid: "#8fc46f",
      leafDark: "#4f8d58",
      accent: "#f0c86f",
    },
    AUTUMN: {
      skyTop: "#d6dfd8",
      skyMid: "#f2ddba",
      skyLow: "#f7ead2",
      leafLight: "#efd58a",
      leafMid: "#cf9950",
      leafDark: "#7f7e4b",
      accent: "#d88655",
    },
    WINTER: {
      skyTop: "#cbdfe6",
      skyMid: "#e8eadf",
      skyLow: "#f6f2e7",
      leafLight: "#dfe9d4",
      leafMid: "#9eb8a0",
      leafDark: "#5d7d70",
      accent: "#d6e4ee",
    },
  }

  return palettes[season]
}
