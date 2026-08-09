import type { DailyGrowth as PrismaDailyGrowth, LifeEvent as PrismaLifeEvent, Tree as PrismaTree, TreeAsset as PrismaTreeAsset, TreeDNA as PrismaTreeDNA, TreeLog as PrismaTreeLog, TreeStats as PrismaTreeStats, User as PrismaUser, WeeklyGoal as PrismaWeeklyGoal } from "@prisma/client"
import type { DailyGrowth, LifeEvent, LifeTree, TreeAsset, TreeDNA, TreeLog, TreeStats, UserProfile, WeeklyGoal } from "./types"

export function mapUser(user: PrismaUser): UserProfile {
  return {
    id: user.id,
    name: user.name,
    birthday: toDateOnly(user.birthday),
    age: user.age,
    zodiac: user.zodiac ?? "",
    origin: user.origin ?? "",
    career: user.career ?? "",
    avatar: user.avatar ?? undefined,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  }
}

export function mapTree(tree: PrismaTree): LifeTree {
  return {
    id: tree.id,
    userId: tree.userId,
    treeType: tree.treeType,
    treeName: tree.treeName,
    treeAge: tree.treeAge,
    height: tree.height,
    state: tree.state,
    season: tree.season,
    createdAt: tree.createdAt.toISOString(),
    updatedAt: tree.updatedAt.toISOString(),
  }
}

export function mapTreeDNA(dna: PrismaTreeDNA): TreeDNA {
  return {
    treeId: dna.treeId,
    careerGene: dna.careerGene ?? "unknown_gene",
    originGene: dna.originGene ?? "homeland_gene",
    zodiacGene: dna.zodiacGene ?? "unknown_zodiac",
    color: dna.color ?? "blue_glow",
    environment: dna.environment ?? "quiet_valley",
    specialTraits: Array.isArray(dna.specialTraits) ? dna.specialTraits.filter((item): item is string => typeof item === "string") : [],
  }
}

export function mapTreeStats(stats: PrismaTreeStats): TreeStats {
  return {
    treeId: stats.treeId,
    rootPower: stats.rootPower,
    branchPower: stats.branchPower,
    leafPower: stats.leafPower,
    fruitPower: stats.fruitPower,
    wisdomPower: stats.wisdomPower,
    updatedAt: stats.updatedAt.toISOString(),
  }
}

export function mapTreeAsset(asset: PrismaTreeAsset): TreeAsset {
  return {
    id: asset.id,
    treeId: asset.treeId,
    assetType: asset.assetType as TreeAsset["assetType"],
    variant: asset.variant,
    count: asset.count,
    sourceType: asset.sourceType ?? undefined,
    sourceId: asset.sourceId ?? undefined,
    metadata: isObject(asset.metadata) ? asset.metadata : undefined,
  }
}

export function mapDailyGrowth(growth: PrismaDailyGrowth): DailyGrowth {
  return {
    id: growth.id,
    treeId: growth.treeId,
    date: toDateOnly(growth.date),
    sleepHours: growth.sleepHours ?? undefined,
    sportMinutes: growth.sportMinutes ?? undefined,
    readingMinutes: growth.readingMinutes ?? undefined,
    wealthAction: growth.wealthAction ?? undefined,
    sleepScore: growth.sleepScore,
    sportScore: growth.sportScore,
    readingScore: growth.readingScore,
    wealthScore: growth.wealthScore,
    growthPoints: growth.growthPoints,
    createdAt: growth.createdAt.toISOString(),
  }
}

export function mapTreeLog(log: PrismaTreeLog): TreeLog {
  return {
    id: log.id,
    treeId: log.treeId,
    logType: log.logType,
    title: log.title,
    description: log.description ?? "",
    metadata: isObject(log.metadata) ? log.metadata : undefined,
    createdAt: log.createdAt.toISOString(),
  }
}

export function mapLifeEvent(event: PrismaLifeEvent): LifeEvent {
  return {
    id: event.id,
    treeId: event.treeId,
    eventType: event.eventType,
    title: event.title,
    description: event.description ?? undefined,
    date: toDateOnly(event.date),
    treeEffect: isObject(event.treeEffect) ? event.treeEffect : undefined,
    createdAt: event.createdAt.toISOString(),
  }
}

export function mapWeeklyGoal(goal: PrismaWeeklyGoal): WeeklyGoal {
  return {
    id: goal.id,
    treeId: goal.treeId,
    weekStart: toDateOnly(goal.weekStart),
    targetSleepHours: goal.targetSleepHours,
    targetSportMinutes: goal.targetSportMinutes,
    targetReadingMinutes: goal.targetReadingMinutes,
    targetWealthActions: goal.targetWealthActions,
    createdAt: goal.createdAt.toISOString(),
    updatedAt: goal.updatedAt.toISOString(),
  }
}

export function dateOnlyToDate(date: string) {
  return new Date(`${date.slice(0, 10)}T00:00:00.000Z`)
}

function toDateOnly(date: Date) {
  return date.toISOString().slice(0, 10)
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}
