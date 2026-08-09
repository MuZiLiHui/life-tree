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
          <path className="storybook-crown-shadow" d="M172 281 C202 366 300 386 386 363 C468 341 508 279 484 219 C496 283 440 329 356 342 C273 354 207 334 172 281Z" />
          {crownBlobs.map((blob, index) => <path className={`storybook-leaf-blob tone-${index % 4}`} d={blob.d} transform={blob.transform} key={index} />)}
          <g className="storybook-leaf-veins">
            {leafVeins.map((d) => <path d={d} key={d} />)}
          </g>
          {Array.from({ length: leafCount }).map((_, index) => {
            const point = leafPoint(index, leafCount)
            return <ellipse className="storybook-leaf-dot" cx={point.x} cy={point.y} rx={point.rx} ry={point.ry} transform={`rotate(${point.rotate} ${point.x} ${point.y})`} key={index} />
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
  "M246 240 C284 219 328 213 371 226",
  "M224 290 C275 271 331 269 392 286",
  "M286 180 C319 216 341 252 352 296",
  "M412 237 C383 262 360 293 347 330",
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

const crownBlobs = [
  { d: "M0 -74 C48 -86 98 -52 105 -4 C114 53 55 83 3 75 C-51 67 -101 38 -100 -12 C-99 -58 -47 -80 0 -74Z", transform: "translate(248 264) scale(1.08) rotate(-10)" },
  { d: "M-4 -72 C48 -78 92 -40 98 8 C104 58 44 85 -8 76 C-63 67 -94 29 -88 -16 C-82 -57 -50 -68 -4 -72Z", transform: "translate(318 216) scale(1.18) rotate(4)" },
  { d: "M4 -70 C55 -70 92 -35 92 13 C92 62 38 80 -9 78 C-60 76 -101 42 -94 -11 C-88 -56 -45 -78 4 -70Z", transform: "translate(402 264) scale(1.04) rotate(12)" },
  { d: "M0 -64 C42 -72 82 -42 88 0 C95 49 47 72 -1 70 C-46 68 -86 38 -86 -8 C-86 -48 -42 -68 0 -64Z", transform: "translate(286 318) scale(.98) rotate(8)" },
  { d: "M2 -62 C48 -70 88 -36 86 8 C84 53 36 70 -8 68 C-54 65 -85 33 -80 -10 C-75 -49 -40 -66 2 -62Z", transform: "translate(372 322) scale(.98) rotate(-14)" },
] as const

function leafPoint(index: number, total: number) {
  const angle = index * 2.39996
  const radius = Math.sqrt(index / total) * 142
  const x = 320 + Math.cos(angle) * radius * 1.12
  const y = 252 + Math.sin(angle) * radius * 0.74
  return {
    x,
    y,
    rx: 2.2 + (index % 4) * 0.28,
    ry: 1.1 + (index % 3) * 0.2,
    rotate: (index * 37) % 180,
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
