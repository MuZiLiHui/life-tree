import type { TreeRenderData } from "@/lib/life-tree/render"

export function LifeTreeScene({ renderData, isGrowing }: { renderData: TreeRenderData | null; isGrowing: boolean }) {
  const stats = renderData?.stats
  const visual = renderData?.visual
  const elements = renderData?.elements
  const height = renderData?.tree.height ?? 2.16
  const heightScale = clamp(height / 2.4, 0.7, 1.55)
  const crownSize = visual?.crown.size ?? 1
  const leafCount = elements?.leaves ?? 88
  const flowers = Math.min(elements?.flowers ?? 0, 18)
  const fruits = Math.min(elements?.fruits ?? 0, 16)
  const auraOpacity = clamp((stats?.wisdomPower ?? 80) / 320, 0.14, 0.58)
  const rootOpacity = clamp((stats?.rootPower ?? 70) / 150, 0.28, 0.9)

  const crownParts = [
    [320, 235, 118, 96], [242, 276, 92, 76], [395, 268, 99, 78],
    [295, 175, 83, 68], [366, 186, 78, 64], [318, 302, 120, 72],
  ]

  return (
    <div className={`visual-wrap ${isGrowing ? "growing" : ""}`}>
      <div className="mist" />
      <svg viewBox="0 0 640 560" role="img" aria-label="生命树视觉">
        <ellipse className="aura-ring" cx="320" cy="245" rx="175" ry="150" style={{ opacity: auraOpacity }} />
        <ellipse className="ground" cx="320" cy="498" rx="250" ry="35" />
        <g style={{ opacity: rootOpacity }}>
          {rootPaths.slice(0, elements?.roots ? 5 : 2).map((d) => <path className="root-line" d={d} key={d} />)}
        </g>
        <path className="trunk" d="M282 493 C288 410 292 334 304 262 C310 229 332 229 338 262 C350 334 354 410 360 493 Z" transform={`translate(0 ${52 - heightScale * 38}) scale(1 ${heightScale})`} />
        <path className="branch" d="M314 328 C268 300 237 270 209 232" transform={`translate(0 ${36 - heightScale * 26}) scale(${crownSize} ${heightScale}) translate(${320 * (1 / crownSize - 1)} 0)`} />
        <path className="branch" d="M332 315 C384 292 424 255 455 208" transform={`translate(0 ${36 - heightScale * 26}) scale(${crownSize} ${heightScale}) translate(${320 * (1 / crownSize - 1)} 0)`} />
        <g>
          {crownParts.map(([cx, cy, rx, ry], index) => (
            <ellipse className="crown-main" cx={cx} cy={cy} rx={rx * crownSize} ry={ry * crownSize} fill={index % 2 ? "#5aa36c" : "#3f8d60"} key={`${cx}-${cy}`} />
          ))}
        </g>
        <g>
          {Array.from({ length: leafCount }).map((_, index) => {
            const angle = index * 2.399
            const radius = Math.sqrt(index / leafCount) * 145 * crownSize
            const cx = 320 + Math.cos(angle) * radius * 1.08
            const cy = 246 + Math.sin(angle) * radius * 0.72
            return <circle className="leaf-dot" cx={cx} cy={cy} r={2.2 + (index % 5) * 0.35} key={index} />
          })}
        </g>
        <g>
          {Array.from({ length: flowers }).map((_, index) => {
            const angle = index * 2.07 + 0.4
            return <circle className="flower" cx={320 + Math.cos(angle) * (50 + (index % 4) * 28) * crownSize} cy={238 + Math.sin(angle) * (38 + (index % 5) * 18) * crownSize} r="5" key={index} />
          })}
        </g>
        <g>
          {Array.from({ length: fruits }).map((_, index) => {
            const angle = index * 2.41 + 1.1
            return <circle className="fruit" cx={320 + Math.cos(angle) * (42 + (index % 5) * 22) * crownSize} cy={272 + Math.sin(angle) * (28 + (index % 4) * 15) * crownSize} r="7" key={index} />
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

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}
