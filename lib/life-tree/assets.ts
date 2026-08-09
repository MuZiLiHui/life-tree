import type { TreeAsset, TreeStats } from "./types"

export type AssetUnlock = Pick<TreeAsset, "assetType" | "variant" | "count"> & {
  reason: string
  title: string
}

export function evaluateAssetUnlocks(stats: TreeStats): AssetUnlock[] {
  const unlocked: AssetUnlock[] = []

  if (stats.wisdomPower >= 80) {
    unlocked.push({ assetType: "flower", variant: "wisdom_flower", count: 1, reason: "wisdom_power_above_80", title: "智慧之花开放" })
  }

  if (stats.fruitPower >= 70) {
    unlocked.push({ assetType: "fruit", variant: "golden_apple", count: 1, reason: "fruit_power_above_70", title: "金色果实生长" })
  }

  if (stats.rootPower >= 80) {
    unlocked.push({ assetType: "root", variant: "visible_roots", count: 1, reason: "root_power_above_80", title: "根系显现" })
  }

  if (stats.branchPower >= 80) {
    unlocked.push({ assetType: "crown", variant: "wide_crown", count: 1, reason: "branch_power_above_80", title: "树冠舒展" })
  }

  if (stats.wisdomPower >= 90) {
    unlocked.push({ assetType: "aura", variant: "blue_aura", count: 1, reason: "wisdom_power_above_90", title: "蓝色光环增强" })
  }

  return unlocked
}

export function upsertAsset(assets: TreeAsset[], incoming: AssetUnlock, treeId: string, sourceId?: string) {
  const existing = assets.find((asset) => asset.assetType === incoming.assetType && asset.variant === incoming.variant)

  if (existing) {
    if (incoming.assetType === "flower" || incoming.assetType === "fruit") {
      existing.count += incoming.count
      return true
    }

    return false
  }

  assets.push({
    id: crypto.randomUUID(),
    treeId,
    assetType: incoming.assetType,
    variant: incoming.variant,
    count: incoming.count,
    sourceType: "daily_growth",
    sourceId,
    metadata: { reason: incoming.reason },
  })

  return true
}

export function countAssets(assets: TreeAsset[], assetType: TreeAsset["assetType"]) {
  return assets.filter((asset) => asset.assetType === assetType).reduce((sum, asset) => sum + asset.count, 0)
}
