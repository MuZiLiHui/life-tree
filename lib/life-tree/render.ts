import { countAssets } from "./assets"
import { getAgeStage, getAgeStageName } from "./age-stage"
import { seasonLabels } from "./season"
import { treeStateLabels } from "./state-machine"
import type { LifeTree, TreeAsset, TreeDNA, TreeStats } from "./types"

export function buildTreeRenderData({
  tree,
  dna,
  stats,
  assets,
}: {
  tree: LifeTree
  dna: TreeDNA
  stats: TreeStats
  assets: TreeAsset[]
}) {
  const auraAsset = assets.find((asset) => asset.assetType === "aura")

  return {
    version: "1.0",
    tree: {
      id: tree.id,
      name: tree.treeName,
      type: tree.treeType,
      state: tree.state,
      stateName: treeStateLabels[tree.state],
      age: tree.treeAge,
      ageStage: getAgeStage(tree.treeAge),
      ageStageName: getAgeStageName(tree.treeAge),
      height: tree.height,
      season: tree.season,
      seasonName: seasonLabels[tree.season],
    },
    stats,
    visual: {
      environment: dna.environment,
      color: dna.color,
      trunk: {
        height: tree.height,
        width: clamp(stats.rootPower / 220, 0.24, 0.9),
        color: "#7a5437",
      },
      crown: {
        size: clamp(stats.branchPower / 76, 0.82, 1.55),
        density: clamp(stats.leafPower / 100, 0.35, 1),
        color: "#3f8d60",
      },
      roots: {
        visibility: clamp(stats.rootPower / 120, 0.2, 1),
        depth: clamp(stats.rootPower / 130, 0.2, 1),
      },
      aura: {
        type: auraAsset?.variant ?? dna.color,
        intensity: clamp(stats.wisdomPower / 130, 0.1, 1),
      },
    },
    elements: {
      leaves: Math.round(clamp(stats.leafPower * 1.25, 40, 190)),
      flowers: countAssets(assets, "flower"),
      fruits: countAssets(assets, "fruit"),
      birds: countAssets(assets, "bird"),
      roots: countAssets(assets, "root"),
      crowns: countAssets(assets, "crown"),
      aura: countAssets(assets, "aura"),
    },
    animations: [
      { type: "leaf_sway", intensity: clamp(stats.branchPower / 200, 0.1, 0.7) },
      { type: "aura_pulse", intensity: clamp(stats.wisdomPower / 130, 0.1, 1) },
    ],
    spirit: buildTreeSpiritMessage({ tree, stats, assets }),
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

export type TreeRenderData = ReturnType<typeof buildTreeRenderData>

function buildTreeSpiritMessage({ tree, stats, assets }: { tree: LifeTree; stats: TreeStats; assets: TreeAsset[] }) {
  const powers = [
    ["root", stats.rootPower],
    ["branch", stats.branchPower],
    ["leaf", stats.leafPower],
    ["fruit", stats.fruitPower],
    ["wisdom", stats.wisdomPower],
  ] as const
  const [strongest] = powers.reduce((best, item) => item[1] > best[1] ? item : best)
  const fruitCount = countAssets(assets, "fruit")
  const flowerCount = countAssets(assets, "flower")

  const lines: Record<typeof strongest, string> = {
    root: "我感觉根系又向下安静地伸了一点。今天的稳定感，会在以后托住你。",
    branch: "枝条正在舒展。你给身体的活动，会变成我向外展开的力量。",
    leaf: "叶片更密了。那些细小但持续的照料，正在让我多一点生气。",
    fruit: "果实在积累重量。你对现实生活的经营，已经开始留下清晰的回声。",
    wisdom: "蓝色微光更亮了。你读过、想过、记住的东西，正在变成我的年轮。",
  }

  const suffix = fruitCount > 8
    ? "树上已有许多纪念果实，我会替你保存这些节点。"
    : flowerCount > 6
      ? "花开得很安静，说明你的内在世界正在变得丰盛。"
      : `${tree.treeAge} 岁的我，还会继续和你一起生长。`

  return {
    title: "树灵今日回应",
    message: `${lines[strongest]}${suffix}`,
  }
}
