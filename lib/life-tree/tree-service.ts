import { Prisma } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { evaluateAssetUnlocks } from "./assets"
import { calculateDailyGrowth, round } from "./growth"
import { generateTreeDNA, generateTreeName } from "./dna"
import { calculateAge, getZodiac } from "./profile"
import { buildTreeRenderData } from "./render"
import { getCurrentSeason } from "./season"
import { evaluateTreeState } from "./state-machine"
import type { DailyGrowthSubmissionInput, GrowthDimensionKey, GrowthSummary, LifeEventType, TreeLog, UserProfile, WeeklyGoalInput, WeeklyGoalState } from "./types"
import { dateOnlyToDate, mapDailyGrowth, mapLifeEvent, mapTree, mapTreeAsset, mapTreeDNA, mapTreeLog, mapTreeStats, mapUser, mapWeeklyGoal } from "./prisma-mappers"

const demoUserId = "00000000-0000-0000-0000-000000000001"
const treeBundleInclude = Prisma.validator<Prisma.TreeInclude>()({ dna: true, stats: true, assets: true })

export async function upsertProfile(input: {
  name: string
  birthday: string
  origin: string
  career: string
  avatar?: string
}) {
  const user = await prisma.user.upsert({
    where: { id: demoUserId },
    update: {
      name: input.name,
      birthday: dateOnlyToDate(input.birthday),
      age: calculateAge(input.birthday),
      zodiac: getZodiac(input.birthday),
      origin: input.origin,
      career: input.career,
      avatar: input.avatar || null,
    },
    create: {
      id: demoUserId,
      name: input.name,
      birthday: dateOnlyToDate(input.birthday),
      age: calculateAge(input.birthday),
      zodiac: getZodiac(input.birthday),
      origin: input.origin,
      career: input.career,
      avatar: input.avatar || null,
    },
  })

  return mapUser(user)
}

export async function ensureDemoProfile(): Promise<UserProfile> {
  const existing = await prisma.user.findUnique({ where: { id: demoUserId } })
  if (existing) return mapUser(existing)

  throw new Error("USER_PROFILE_REQUIRED")
}

export async function getOnboardingState() {
  const user = await prisma.user.findUnique({ where: { id: demoUserId } })
  const tree = user ? await prisma.tree.findUnique({ where: { userId: user.id } }) : null

  return {
    hasProfile: Boolean(user),
    hasTree: Boolean(tree),
    user: user ? mapUser(user) : null,
  }
}

export async function exportLifeTreeData() {
  const user = await prisma.user.findUnique({
    where: { id: demoUserId },
    include: {
      tree: {
        include: {
          dna: true,
          stats: true,
          dailyGrowth: { orderBy: { date: "asc" } },
          weeklyGoals: { orderBy: { weekStart: "asc" } },
          lifeEvents: { orderBy: { date: "asc" } },
          assets: { orderBy: { createdAt: "asc" } },
          logs: { orderBy: { createdAt: "asc" } },
        },
      },
    },
  })

  if (!user) return null

  const { tree, ...profile } = user
  return {
    format: "life-tree-backup",
    version: 1,
    exportedAt: new Date().toISOString(),
    profile,
    tree,
  }
}

export async function initTree(treeName?: string) {
  const user = await ensureDemoProfile()
  const existingTree = await prisma.tree.findUnique({
    where: { userId: user.id },
    include: treeBundleInclude,
  })

  if (existingTree?.dna && existingTree.stats) {
    return {
      tree: mapTree(existingTree),
      dna: mapTreeDNA(existingTree.dna),
      stats: mapTreeStats(existingTree.stats),
      assets: existingTree.assets.map(mapTreeAsset),
    }
  }

  const treeId = crypto.randomUUID()
  const dna = generateTreeDNA(user, treeId)
  const resolvedTreeName = treeName || generateTreeName(dna)
  const initialHeight = round(Math.max(0.45, user.age * 0.067), 2)
  const initialState = user.age >= 25 ? "MATURE" : "YOUNG"

  const created = await prisma.tree.create({
    data: {
      id: treeId,
      userId: user.id,
      treeType: "WISDOM_CEDAR",
      treeName: resolvedTreeName,
      treeAge: user.age,
      height: initialHeight,
      state: initialState,
      season: getCurrentSeason(),
      dna: {
        create: {
          careerGene: dna.careerGene,
          originGene: dna.originGene,
          zodiacGene: dna.zodiacGene,
          color: dna.color,
          environment: dna.environment,
          specialTraits: dna.specialTraits,
        },
      },
      stats: {
        create: {
          rootPower: 82,
          branchPower: 76,
          leafPower: 68,
          fruitPower: 55,
          wisdomPower: 90,
        },
      },
      assets: {
        create: [
          { assetType: "bird", variant: "guardian_bird", count: 1 },
          { assetType: "aura", variant: "blue_aura", count: 1 },
          { assetType: "root", variant: "visible_roots", count: 1 },
          { assetType: "flower", variant: "wisdom_flower", count: 5 },
          { assetType: "fruit", variant: "golden_apple", count: 3 },
        ],
      },
      logs: {
        create: [
          createLogData("TREE_CREATED", "生命树诞生了", "一棵属于你的生命树开始生长。"),
          createLogData("ASSET_UNLOCKED", "蓝色微光出现", "智慧力量让树冠周围浮现柔和光环。"),
        ],
      },
    },
    include: treeBundleInclude,
  })

  if (!created.dna || !created.stats) throw new Error("TREE_INIT_FAILED")

  return {
    tree: mapTree(created),
    dna: mapTreeDNA(created.dna),
    stats: mapTreeStats(created.stats),
    assets: created.assets.map(mapTreeAsset),
  }
}

export async function updateTreeProfile(input: { treeName: string }) {
  const state = await getOnboardingState()
  if (!state.hasProfile || !state.hasTree) {
    return {
      ok: false as const,
      error: {
        code: "TREE_NOT_FOUND",
        message: "请先生成生命树。",
      },
    }
  }

  const tree = await prisma.tree.update({
    where: { userId: demoUserId },
    data: { treeName: input.treeName },
    include: treeBundleInclude,
  })

  if (!tree.dna || !tree.stats) throw new Error("TREE_NOT_FOUND")

  return {
    ok: true as const,
    render: buildTreeRenderData({
      tree: mapTree(tree),
      dna: mapTreeDNA(tree.dna),
      stats: mapTreeStats(tree.stats),
      assets: tree.assets.map(mapTreeAsset),
    }),
  }
}

export async function getTreeRender() {
  const state = await getOnboardingState()
  if (!state.hasProfile) {
    return { needsOnboarding: true as const, step: "profile" as const }
  }
  if (!state.hasTree) {
    return { needsOnboarding: true as const, step: "tree" as const, user: state.user }
  }

  const bundle = await getTreeBundle()
  return { needsOnboarding: false as const, ...buildTreeRenderData(bundle) }
}

export async function getTreeLogs(limit = 20, kind?: "tree_diary") {
  const state = await getOnboardingState()
  if (!state.hasProfile || !state.hasTree) return []

  const tree = await prisma.tree.findUniqueOrThrow({ where: { userId: demoUserId } })
  const where: Prisma.TreeLogWhereInput = { treeId: tree.id }
  if (kind) {
    where.metadata = {
      path: ["kind"],
      equals: kind,
    }
  }

  const logs = await prisma.treeLog.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: limit,
  })

  return logs.map(mapTreeLog)
}

export async function getDailyGrowthByDate(dateInput: string) {
  const state = await getOnboardingState()
  if (!state.hasProfile || !state.hasTree) return null

  const tree = await prisma.tree.findUniqueOrThrow({ where: { userId: demoUserId } })
  const growth = await prisma.dailyGrowth.findUnique({
    where: {
      treeId_date: {
        treeId: tree.id,
        date: dateOnlyToDate(normalizeDate(dateInput)),
      },
    },
  })

  return growth ? mapDailyGrowth(growth) : null
}

export async function getDailyGrowthHistory(days = 7) {
  const state = await getOnboardingState()
  if (!state.hasProfile || !state.hasTree) {
    return {
      items: [],
      summary: buildGrowthSummary([]),
    }
  }

  const tree = await prisma.tree.findUniqueOrThrow({ where: { userId: demoUserId } })
  const today = new Date()
  const from = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()))
  from.setUTCDate(from.getUTCDate() - Math.max(days - 1, 0))

  const items = await prisma.dailyGrowth.findMany({
    where: {
      treeId: tree.id,
      date: { gte: from },
    },
    orderBy: { date: "asc" },
  })

  const mapped = items.map(mapDailyGrowth)

  return {
    items: mapped,
    summary: buildGrowthSummary(mapped),
  }
}

export async function getWeeklyGoalState(): Promise<WeeklyGoalState | null> {
  const state = await getOnboardingState()
  if (!state.hasProfile || !state.hasTree) return null

  const tree = await prisma.tree.findUniqueOrThrow({ where: { userId: demoUserId } })
  const weekStart = getCurrentWeekStart()
  const goal = await ensureWeeklyGoal(tree.id, weekStart)
  const items = await prisma.dailyGrowth.findMany({
    where: {
      treeId: tree.id,
      date: { gte: weekStart },
    },
    orderBy: { date: "asc" },
  })

  return buildWeeklyGoalState(mapWeeklyGoal(goal), items.map(mapDailyGrowth))
}

export async function upsertWeeklyGoal(input: WeeklyGoalInput) {
  const state = await getOnboardingState()
  if (!state.hasProfile || !state.hasTree) {
    return { ok: false as const, error: { code: "TREE_NOT_FOUND", message: "请先完成资料绑定并生成生命树。" } }
  }

  const tree = await prisma.tree.findUniqueOrThrow({ where: { userId: demoUserId } })
  const weekStart = getCurrentWeekStart()
  await prisma.weeklyGoal.upsert({
    where: {
      treeId_weekStart: {
        treeId: tree.id,
        weekStart,
      },
    },
    update: input,
    create: {
      treeId: tree.id,
      weekStart,
      ...input,
    },
  })

  return { ok: true as const, state: await getWeeklyGoalState() }
}

export async function getLifeEvents(limit = 20) {
  const state = await getOnboardingState()
  if (!state.hasProfile || !state.hasTree) return []

  const tree = await prisma.tree.findUniqueOrThrow({ where: { userId: demoUserId } })
  const events = await prisma.lifeEvent.findMany({
    where: { treeId: tree.id },
    orderBy: { date: "desc" },
    take: limit,
  })

  return events.map(mapLifeEvent)
}

export async function addLifeEvent(input: {
  eventType: LifeEventType
  title: string
  description?: string
  date: string
}) {
  const state = await getOnboardingState()
  if (!state.hasProfile || !state.hasTree) {
    return {
      ok: false as const,
      error: {
        code: "TREE_NOT_FOUND",
        message: "请先完成资料绑定并生成生命树。",
      },
    }
  }

  const eventDate = dateOnlyToDate(input.date)

  return prisma.$transaction(async (tx) => {
    const tree = await tx.tree.findUniqueOrThrow({
      where: { userId: demoUserId },
      include: treeBundleInclude,
    })

    if (!tree.stats || !tree.dna) throw new Error("TREE_NOT_READY")

    const treeEffect = buildLifeEventEffect(input.eventType)
    const event = await tx.lifeEvent.create({
      data: {
        treeId: tree.id,
        eventType: input.eventType,
        title: input.title,
        description: input.description || null,
        date: eventDate,
        treeEffect,
      },
    })

    await tx.treeStats.update({
      where: { treeId: tree.id },
      data: {
        fruitPower: { increment: treeEffect.statsDelta.fruitPower },
        wisdomPower: { increment: treeEffect.statsDelta.wisdomPower },
      },
    })

    await tx.treeAsset.upsert({
      where: {
        treeId_assetType_variant: {
          treeId: tree.id,
          assetType: "fruit",
          variant: treeEffect.assetVariant,
        },
      },
      update: {
        count: { increment: 1 },
        sourceType: "life_event",
        sourceId: event.id,
        metadata: { eventType: input.eventType, title: input.title },
      },
      create: {
        treeId: tree.id,
        assetType: "fruit",
        variant: treeEffect.assetVariant,
        count: 1,
        sourceType: "life_event",
        sourceId: event.id,
        metadata: { eventType: input.eventType, title: input.title },
      },
    })

    const log = await tx.treeLog.create({
      data: {
        treeId: tree.id,
        ...createLogData("LIFE_EVENT", "生命树记住了一件人生事件", `${input.title} 被刻进了生命树，并结出一枚纪念果实。`, {
          lifeEventId: event.id,
          eventType: input.eventType,
          assetVariant: treeEffect.assetVariant,
          statsDelta: treeEffect.statsDelta,
        }),
      },
    })

    const bundle = await getTreeBundleWithClient(tx)

    return {
      ok: true as const,
      lifeEvent: mapLifeEvent(event),
      treeEffect,
      log: mapTreeLog(log),
      render: buildTreeRenderData(bundle),
    }
  })
}

export async function updateLifeEvent(id: string, input: {
  eventType: LifeEventType
  title: string
  description?: string
  date: string
}) {
  const state = await getOnboardingState()
  if (!state.hasProfile || !state.hasTree) {
    return { ok: false as const, error: { code: "TREE_NOT_FOUND", message: "请先完成资料绑定并生成生命树。" } }
  }

  return prisma.$transaction(async (tx) => {
    const tree = await tx.tree.findUniqueOrThrow({ where: { userId: demoUserId }, include: treeBundleInclude })
    const existing = await tx.lifeEvent.findFirst({ where: { id, treeId: tree.id } })

    if (!existing) {
      return { ok: false as const, error: { code: "LIFE_EVENT_NOT_FOUND", message: "没有找到这条人生事件。" } }
    }

    const oldEffect = parseLifeEventEffect(existing.treeEffect)
    const newEffect = buildLifeEventEffect(input.eventType)

    await applyLifeEventEffectDelta(tx, tree.id, oldEffect, -1)
    await applyLifeEventEffectDelta(tx, tree.id, newEffect, 1, id, input.title, input.eventType)

    const event = await tx.lifeEvent.update({
      where: { id },
      data: {
        eventType: input.eventType,
        title: input.title,
        description: input.description || null,
        date: dateOnlyToDate(input.date),
        treeEffect: newEffect,
      },
    })

    const log = await tx.treeLog.create({
      data: {
        treeId: tree.id,
        ...createLogData("LIFE_EVENT", "人生事件被更新了", `${input.title} 的记录已更新，生命树也同步调整了纪念果实。`, {
          lifeEventId: id,
          eventType: input.eventType,
          assetVariant: newEffect.assetVariant,
        }),
      },
    })

    const bundle = await getTreeBundleWithClient(tx)

    return {
      ok: true as const,
      lifeEvent: mapLifeEvent(event),
      log: mapTreeLog(log),
      render: buildTreeRenderData(bundle),
    }
  })
}

export async function deleteLifeEvent(id: string) {
  const state = await getOnboardingState()
  if (!state.hasProfile || !state.hasTree) {
    return { ok: false as const, error: { code: "TREE_NOT_FOUND", message: "请先完成资料绑定并生成生命树。" } }
  }

  return prisma.$transaction(async (tx) => {
    const tree = await tx.tree.findUniqueOrThrow({ where: { userId: demoUserId }, include: treeBundleInclude })
    const existing = await tx.lifeEvent.findFirst({ where: { id, treeId: tree.id } })

    if (!existing) {
      return { ok: false as const, error: { code: "LIFE_EVENT_NOT_FOUND", message: "没有找到这条人生事件。" } }
    }

    const effect = parseLifeEventEffect(existing.treeEffect)
    await applyLifeEventEffectDelta(tx, tree.id, effect, -1)
    await tx.lifeEvent.delete({ where: { id } })

    const log = await tx.treeLog.create({
      data: {
        treeId: tree.id,
        ...createLogData("LIFE_EVENT", "人生事件被移除了", `${existing.title} 已从生命树记录中移除。`, {
          lifeEventId: id,
          eventType: existing.eventType,
          assetVariant: effect.assetVariant,
        }),
      },
    })

    const bundle = await getTreeBundleWithClient(tx)

    return {
      ok: true as const,
      log: mapTreeLog(log),
      render: buildTreeRenderData(bundle),
    }
  })
}

export async function submitDailyGrowth(input: DailyGrowthSubmissionInput) {
  const state = await getOnboardingState()
  if (!state.hasProfile || !state.hasTree) {
    return {
      ok: false as const,
      error: {
        code: "TREE_NOT_FOUND",
        message: "请先完成资料绑定并生成生命树。",
      },
    }
  }

  const date = normalizeDate(input.date)
  const growthDate = dateOnlyToDate(date)

  try {
    return await prisma.$transaction(async (tx) => {
      const tree = await tx.tree.findUniqueOrThrow({
        where: { userId: demoUserId },
        include: treeBundleInclude,
      })

      if (!tree.stats || !tree.dna) throw new Error("TREE_NOT_READY")

      const existingGrowth = await tx.dailyGrowth.findUnique({
        where: {
          treeId_date: {
            treeId: tree.id,
            date: growthDate,
          },
        },
      })

      const previousGrowth = existingGrowth
        ? calculateDailyGrowth({
            date,
            sleepScore: existingGrowth.sleepScore,
            sportScore: existingGrowth.sportScore,
            readingScore: existingGrowth.readingScore,
            wealthScore: existingGrowth.wealthScore,
          })
        : null

      const nextGrowth = calculateDailyGrowth({ ...input, date })
      const statsDelta = previousGrowth
        ? {
            rootPower: round(nextGrowth.statsDelta.rootPower - previousGrowth.statsDelta.rootPower),
            branchPower: round(nextGrowth.statsDelta.branchPower - previousGrowth.statsDelta.branchPower),
            leafPower: round(nextGrowth.statsDelta.leafPower - previousGrowth.statsDelta.leafPower),
            fruitPower: round(nextGrowth.statsDelta.fruitPower - previousGrowth.statsDelta.fruitPower),
            wisdomPower: round(nextGrowth.statsDelta.wisdomPower - previousGrowth.statsDelta.wisdomPower),
          }
        : nextGrowth.statsDelta

      const heightDelta = previousGrowth ? round(nextGrowth.heightDelta - previousGrowth.heightDelta, 4) : nextGrowth.heightDelta

      const dailyGrowth = existingGrowth
        ? await tx.dailyGrowth.update({
            where: { id: existingGrowth.id },
            data: {
              sleepHours: input.sleepHours ?? null,
              sportMinutes: input.sportMinutes ?? null,
              readingMinutes: input.readingMinutes ?? null,
              wealthAction: input.wealthAction ?? null,
              sleepScore: input.sleepScore,
              sportScore: input.sportScore,
              readingScore: input.readingScore,
              wealthScore: input.wealthScore,
              growthPoints: nextGrowth.growthPoints,
            },
          })
        : await tx.dailyGrowth.create({
            data: {
              treeId: tree.id,
              date: growthDate,
              sleepHours: input.sleepHours ?? null,
              sportMinutes: input.sportMinutes ?? null,
              readingMinutes: input.readingMinutes ?? null,
              wealthAction: input.wealthAction ?? null,
              sleepScore: input.sleepScore,
              sportScore: input.sportScore,
              readingScore: input.readingScore,
              wealthScore: input.wealthScore,
              growthPoints: nextGrowth.growthPoints,
            },
          })

      const updatedStats = await tx.treeStats.update({
        where: { treeId: tree.id },
        data: {
          rootPower: { increment: statsDelta.rootPower },
          branchPower: { increment: statsDelta.branchPower },
          leafPower: { increment: statsDelta.leafPower },
          fruitPower: { increment: statsDelta.fruitPower },
          wisdomPower: { increment: statsDelta.wisdomPower },
        },
      })

      const stateResult = evaluateTreeState({
        treeAge: tree.treeAge,
        currentState: tree.state,
        rootPower: updatedStats.rootPower,
        fruitPower: updatedStats.fruitPower,
        wisdomPower: updatedStats.wisdomPower,
      })

      const updatedTree = await tx.tree.update({
        where: { id: tree.id },
        data: {
          height: { increment: heightDelta },
          state: stateResult.newState,
        },
      })

      if (stateResult.stateChanged) {
        await tx.treeLog.create({
          data: {
            treeId: tree.id,
            ...createLogData("STATE_CHANGED", "生命树进入新的阶段", `生命树从 ${stateResult.oldState} 成长为 ${stateResult.newState}。`),
          },
        })
      }

      const unlockedAssets = existingGrowth ? [] : evaluateAssetUnlocks(mapTreeStats(updatedStats))
      const appliedUnlocks = []

      for (const asset of unlockedAssets) {
        const existing = await tx.treeAsset.findUnique({
          where: {
            treeId_assetType_variant: {
              treeId: tree.id,
              assetType: asset.assetType,
              variant: asset.variant,
            },
          },
        })

        if (existing && (asset.assetType === "flower" || asset.assetType === "fruit")) {
          await tx.treeAsset.update({
            where: { id: existing.id },
            data: { count: { increment: asset.count }, sourceType: "daily_growth", sourceId: dailyGrowth.id, metadata: { reason: asset.reason } },
          })
          appliedUnlocks.push(asset)
        }

        if (!existing) {
          await tx.treeAsset.create({
            data: {
              treeId: tree.id,
              assetType: asset.assetType,
              variant: asset.variant,
              count: asset.count,
              sourceType: "daily_growth",
              sourceId: dailyGrowth.id,
              metadata: { reason: asset.reason },
            },
          })
          appliedUnlocks.push(asset)
        }
      }

      if (appliedUnlocks.length > 0) {
        await tx.treeLog.create({
          data: {
            treeId: tree.id,
            ...createLogData("ASSET_UNLOCKED", "树上元素发生变化", appliedUnlocks.map((asset) => asset.title).join("、") + "。"),
          },
        })
      }

      const logTitle = existingGrowth ? "今日成长被更新了" : "生命树获得了新的成长"
      const log = await tx.treeLog.create({
        data: {
          treeId: tree.id,
          ...createLogData("DAILY_GROWTH", logTitle, `${date} 成长记录为 +${nextGrowth.growthPoints}，本次树高变化 ${heightDelta.toFixed(4)} m。`, {
            dailyGrowthId: dailyGrowth.id,
            action: existingGrowth ? "updated" : "created",
            statsDelta,
          }),
        },
      })
      const spiritLog = await tx.treeLog.create({
        data: {
          treeId: tree.id,
          ...createTreeDiaryLogData({
            dailyGrowthId: dailyGrowth.id,
            date,
            input,
            growthPoints: nextGrowth.growthPoints,
            heightDelta,
            action: existingGrowth ? "updated" : "created",
          }),
        },
      })

      const assets = await tx.treeAsset.findMany({ where: { treeId: tree.id } })
      const render = buildTreeRenderData({
        tree: mapTree(updatedTree),
        dna: mapTreeDNA(tree.dna),
        stats: mapTreeStats(updatedStats),
        assets: assets.map(mapTreeAsset),
      })

      return {
        ok: true as const,
        dailyGrowth: mapDailyGrowth(dailyGrowth),
        statsDelta,
        treeUpdates: {
          heightDelta,
          newHeight: render.tree.height,
          stateChanged: stateResult.stateChanged,
          newState: render.tree.state,
          unlockedAssets: appliedUnlocks,
        },
        log: mapTreeLog(spiritLog),
        render,
      }
    })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return {
        ok: false as const,
        error: {
          code: "DAILY_GROWTH_ALREADY_EXISTS",
          message: "今天已经成长过了。",
        },
      }
    }

    throw error
  }
}

export function normalizeDate(date: string) {
  return date.slice(0, 10)
}

async function getTreeBundle() {
  return getTreeBundleWithClient(prisma)
}

async function getTreeBundleWithClient(client: Pick<typeof prisma, "tree">) {
  const tree = await client.tree.findUniqueOrThrow({
    where: { userId: demoUserId },
    include: treeBundleInclude,
  })

  if (!tree.dna || !tree.stats) throw new Error("TREE_NOT_FOUND")

  return {
    tree: mapTree(tree),
    dna: mapTreeDNA(tree.dna),
    stats: mapTreeStats(tree.stats),
    assets: tree.assets.map(mapTreeAsset),
  }
}

function buildLifeEventEffect(eventType: LifeEventType) {
  const variantByType: Record<LifeEventType, string> = {
    CAREER: "golden_career_apple",
    FAMILY: "warm_family_apple",
    EDUCATION: "wisdom_seed_apple",
    TRAVEL: "distant_journey_apple",
    HEALTH: "vitality_apple",
    WEALTH: "amber_wealth_apple",
    RELATIONSHIP: "heart_bloom_apple",
    ACHIEVEMENT: "honor_apple",
    OTHER: "memory_apple",
  }

  return {
    assetType: "fruit",
    assetVariant: variantByType[eventType],
    statsDelta: {
      fruitPower: 6,
      wisdomPower: eventType === "EDUCATION" || eventType === "ACHIEVEMENT" ? 4 : 2,
    },
  }
}

type LifeEventEffect = ReturnType<typeof buildLifeEventEffect>

function parseLifeEventEffect(value: Prisma.JsonValue): LifeEventEffect {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    const assetVariant = typeof value.assetVariant === "string" ? value.assetVariant : "memory_apple"
    const rawStats = typeof value.statsDelta === "object" && value.statsDelta !== null && !Array.isArray(value.statsDelta) ? value.statsDelta : {}
    return {
      assetType: "fruit",
      assetVariant,
      statsDelta: {
        fruitPower: typeof rawStats.fruitPower === "number" ? rawStats.fruitPower : 6,
        wisdomPower: typeof rawStats.wisdomPower === "number" ? rawStats.wisdomPower : 2,
      },
    }
  }

  return buildLifeEventEffect("OTHER")
}

async function applyLifeEventEffectDelta(
  tx: Prisma.TransactionClient,
  treeId: string,
  effect: LifeEventEffect,
  direction: 1 | -1,
  sourceId?: string,
  title?: string,
  eventType?: LifeEventType,
) {
  await tx.treeStats.update({
    where: { treeId },
    data: {
      fruitPower: { increment: effect.statsDelta.fruitPower * direction },
      wisdomPower: { increment: effect.statsDelta.wisdomPower * direction },
    },
  })

  const asset = await tx.treeAsset.findUnique({
    where: {
      treeId_assetType_variant: {
        treeId,
        assetType: effect.assetType,
        variant: effect.assetVariant,
      },
    },
  })

  if (direction === 1) {
    await tx.treeAsset.upsert({
      where: {
        treeId_assetType_variant: {
          treeId,
          assetType: effect.assetType,
          variant: effect.assetVariant,
        },
      },
      update: {
        count: { increment: 1 },
        sourceType: "life_event",
        sourceId,
        metadata: { eventType, title },
      },
      create: {
        treeId,
        assetType: effect.assetType,
        variant: effect.assetVariant,
        count: 1,
        sourceType: "life_event",
        sourceId,
        metadata: { eventType, title },
      },
    })
    return
  }

  if (!asset) return
  if (asset.count <= 1) {
    await tx.treeAsset.delete({ where: { id: asset.id } })
  } else {
    await tx.treeAsset.update({ where: { id: asset.id }, data: { count: { decrement: 1 } } })
  }
}

function buildGrowthSummary(items: ReturnType<typeof mapDailyGrowth>[]): GrowthSummary {
  const count = items.length || 1
  const sum = items.reduce((acc, item) => ({
    sleepScore: acc.sleepScore + item.sleepScore,
    sportScore: acc.sportScore + item.sportScore,
    readingScore: acc.readingScore + item.readingScore,
    wealthScore: acc.wealthScore + item.wealthScore,
    growthPoints: acc.growthPoints + item.growthPoints,
  }), { sleepScore: 0, sportScore: 0, readingScore: 0, wealthScore: 0, growthPoints: 0 })

  const averages = {
    sleep: round(sum.sleepScore / count),
    sport: round(sum.sportScore / count),
    reading: round(sum.readingScore / count),
    wealth: round(sum.wealthScore / count),
  }
  const weakestDimension = getWeakestDimension(averages)
  const bestDay = items.reduce<ReturnType<typeof mapDailyGrowth> | null>((best, item) => {
    if (!best || item.growthPoints > best.growthPoints) return item
    return best
  }, null)
  const coverageRate = Math.round((items.length / 7) * 100)

  return {
    daysRecorded: items.length,
    currentStreak: calculateCurrentStreak(items),
    coverageRate,
    avgSleepScore: averages.sleep,
    avgSportScore: averages.sport,
    avgReadingScore: averages.reading,
    avgWealthScore: averages.wealth,
    totalGrowthPoints: round(sum.growthPoints),
    bestDay: bestDay ? { date: bestDay.date, growthPoints: bestDay.growthPoints } : undefined,
    weakestDimension,
    statusText: buildWeeklyStatusText(items.length, coverageRate, sum.growthPoints),
    recommendation: buildGrowthRecommendation(weakestDimension.key, weakestDimension.score),
  }
}

function getWeakestDimension(averages: Record<GrowthDimensionKey, number>) {
  const labels: Record<GrowthDimensionKey, string> = {
    sleep: "睡眠",
    sport: "运动",
    reading: "阅读",
    wealth: "财富",
  }

  const [key, score] = (Object.entries(averages) as [GrowthDimensionKey, number][]).sort((a, b) => a[1] - b[1])[0]

  return { key, label: labels[key], score }
}

function calculateCurrentStreak(items: ReturnType<typeof mapDailyGrowth>[]) {
  const dates = new Set(items.map((item) => item.date))
  const cursor = new Date()
  let streak = 0

  while (dates.has(cursor.toISOString().slice(0, 10))) {
    streak += 1
    cursor.setUTCDate(cursor.getUTCDate() - 1)
  }

  return streak
}

function buildWeeklyStatusText(daysRecorded: number, coverageRate: number, totalGrowthPoints: number) {
  if (daysRecorded === 0) return "本周还没有记录，生命树正在等第一份生活能量。"
  if (coverageRate >= 85 && totalGrowthPoints >= 420) return "本周成长很稳定，树冠正在明显变密。"
  if (coverageRate >= 57) return "本周节奏已经建立起来了，继续保持记录会让趋势更清晰。"
  return "本周记录还偏少，先把连续记录的节奏养起来。"
}

function buildGrowthRecommendation(key: GrowthDimensionKey, score: number) {
  if (score >= 80) return "四项状态都不错，明天可以做一次轻量复盘，保持节奏。"

  const recommendations: Record<GrowthDimensionKey, string> = {
    sleep: "明天优先把睡眠拉回 7 小时以上，根系会更稳。",
    sport: "明天安排 20 分钟快走或拉伸，让枝干重新舒展。",
    reading: "明天读 15 分钟就够，先让智慧值不断线。",
    wealth: "明天做一次记账或支出复盘，让果实成长有真实来源。",
  }

  return recommendations[key]
}

function getCurrentWeekStart() {
  const today = new Date()
  const cursor = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()))
  const day = cursor.getUTCDay() || 7
  cursor.setUTCDate(cursor.getUTCDate() - day + 1)
  return cursor
}

async function ensureWeeklyGoal(treeId: string, weekStart: Date) {
  return prisma.weeklyGoal.upsert({
    where: {
      treeId_weekStart: {
        treeId,
        weekStart,
      },
    },
    update: {},
    create: {
      treeId,
      weekStart,
      targetSleepHours: 49,
      targetSportMinutes: 150,
      targetReadingMinutes: 210,
      targetWealthActions: 3,
    },
  })
}

function buildWeeklyGoalState(goal: ReturnType<typeof mapWeeklyGoal>, items: ReturnType<typeof mapDailyGrowth>[]): WeeklyGoalState {
  const current = items.reduce((acc, item) => ({
    sleepHours: acc.sleepHours + (item.sleepHours ?? 0),
    sportMinutes: acc.sportMinutes + (item.sportMinutes ?? 0),
    readingMinutes: acc.readingMinutes + (item.readingMinutes ?? 0),
    wealthActions: acc.wealthActions + (item.wealthAction && item.wealthAction !== "NONE" ? 1 : 0),
  }), { sleepHours: 0, sportMinutes: 0, readingMinutes: 0, wealthActions: 0 })

  const progress = [
    buildGoalProgress("sleep", "睡眠", current.sleepHours, goal.targetSleepHours, "小时"),
    buildGoalProgress("sport", "运动", current.sportMinutes, goal.targetSportMinutes, "分钟"),
    buildGoalProgress("reading", "阅读", current.readingMinutes, goal.targetReadingMinutes, "分钟"),
    buildGoalProgress("wealth", "财富", current.wealthActions, goal.targetWealthActions, "次"),
  ]
  const completedCount = progress.filter((item) => item.progress >= 100).length
  const overallProgress = Math.round(progress.reduce((sum, item) => sum + Math.min(item.progress, 100), 0) / progress.length)

  return {
    goal,
    progress,
    completedCount,
    overallProgress,
    statusText: buildWeeklyGoalStatus(completedCount, overallProgress),
  }
}

function buildGoalProgress(key: GrowthDimensionKey, label: string, current: number, target: number, unit: string) {
  return {
    key,
    label,
    current: round(current),
    target,
    unit,
    progress: target <= 0 ? 100 : Math.round((current / target) * 100),
  }
}

function buildWeeklyGoalStatus(completedCount: number, overallProgress: number) {
  if (completedCount === 4) return "本周四项目标已经完成，生命树获得了非常稳定的照料。"
  if (overallProgress >= 75) return "本周目标接近完成，再补一点就能形成漂亮的闭环。"
  if (overallProgress >= 40) return "本周目标正在推进，优先补最短的那一项。"
  return "本周目标刚开始，先完成一项最容易的小目标。"
}

function buildTreeDiaryEntry({
  date,
  input,
  growthPoints,
  heightDelta,
  action,
}: {
  date: string
  input: DailyGrowthSubmissionInput
  growthPoints: number
  heightDelta: number
  action: "created" | "updated"
}) {
  const dimensions = getDiaryDimensions(input)
  const strongest = dimensions.reduce((best, item) => item.score > best.score ? item : best)
  const weakest = dimensions.reduce((low, item) => item.score < low.score ? item : low)
  const actionText = action === "updated" ? "你重新整理了这一天的记录" : "你把这一天交给了我"
  const metricsText = buildDiaryMetricsText(input)
  const mood = getDiaryMood(growthPoints, weakest.score)

  return `${date}，${actionText}。${strongest.sentence}，${mood.diaryLine}生命树获得了 +${growthPoints} 成长，树高变化 ${heightDelta.toFixed(4)} m。${metricsText}${weakest.score < 45 ? `明天可以轻轻照看一下${weakest.key}，不用用力，先让它不断线。` : "今天的节奏是完整的，我会把它收进年轮里。"}`
}

function createTreeDiaryLogData({
  dailyGrowthId,
  date,
  input,
  growthPoints,
  heightDelta,
  action,
}: {
  dailyGrowthId: string
  date: string
  input: DailyGrowthSubmissionInput
  growthPoints: number
  heightDelta: number
  action: "created" | "updated"
}) {
  const mood = getDiaryMood(growthPoints, Math.min(input.sleepScore, input.sportScore, input.readingScore, input.wealthScore))

  return createLogData("SYSTEM", "树灵写下了一则日记", buildTreeDiaryEntry({ date, input, growthPoints, heightDelta, action }), {
    dailyGrowthId,
    kind: "tree_diary",
    action,
    date,
    growthPoints,
    heightDelta,
    mood: mood.label,
    tone: mood.tone,
    keywords: buildDiaryKeywords(input),
  })
}

function getDiaryDimensions(input: DailyGrowthSubmissionInput) {
  return [
    { key: "睡眠", score: input.sleepScore, sentence: "根系收到了一份安静的照料" },
    { key: "运动", score: input.sportScore, sentence: "枝条像伸过懒腰一样舒展开" },
    { key: "阅读", score: input.readingScore, sentence: "树冠里多了一点清亮的光" },
    { key: "财富", score: input.wealthScore, sentence: "果实把现实里的努力悄悄记住" },
  ]
}

function getDiaryMood(growthPoints: number, lowestScore: number) {
  if (growthPoints >= 80 && lowestScore >= 55) return { label: "丰盛", tone: "bright", diaryLine: "整棵树像被晨光洗过一样明亮。" }
  if (growthPoints >= 65) return { label: "舒展", tone: "calm", diaryLine: "风从枝叶间慢慢经过。" }
  if (growthPoints >= 45) return { label: "安稳", tone: "steady", diaryLine: "今天的生长不喧闹，但很踏实。" }
  return { label: "轻养", tone: "soft", diaryLine: "我会先把这份微小的照料收好。" }
}

function buildDiaryKeywords(input: DailyGrowthSubmissionInput) {
  return getDiaryDimensions(input)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((item) => item.key)
}

function buildDiaryMetricsText(input: DailyGrowthSubmissionInput) {
  const parts = []
  if (input.sleepHours !== undefined) parts.push(`睡眠 ${input.sleepHours} 小时`)
  if (input.sportMinutes !== undefined) parts.push(`运动 ${input.sportMinutes} 分钟`)
  if (input.readingMinutes !== undefined) parts.push(`阅读 ${input.readingMinutes} 分钟`)
  if (input.wealthAction !== undefined) parts.push(`财富行动 ${wealthActionLabels[input.wealthAction]}`)

  return parts.length > 0 ? `我记得：${parts.join("，")}。` : ""
}

const wealthActionLabels: Record<NonNullable<DailyGrowthSubmissionInput["wealthAction"]>, string> = {
  NONE: "未记录",
  TRACKED: "记账/复盘",
  SAVED: "储蓄/少花",
  INVESTED: "投资/配置",
  EARNED: "收入/成交",
}

function createLogData(
  logType: TreeLog["logType"],
  title: string,
  description: string,
  metadata?: Prisma.InputJsonObject,
) {
  return { logType, title, description, metadata }
}
