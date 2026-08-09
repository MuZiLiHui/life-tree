export type TreeState = "SEEDLING" | "YOUNG" | "MATURE" | "OLD" | "FOREST"

export type Season = "SPRING" | "SUMMER" | "AUTUMN" | "WINTER"

export type TreeType = "WISDOM_CEDAR" | "OAK" | "PINE" | "MAPLE" | "BAMBOO"

export type UserProfile = {
  id: string
  name: string
  birthday: string
  age: number
  zodiac: string
  origin: string
  career: string
  avatar?: string
  createdAt: string
  updatedAt: string
}

export type LifeTree = {
  id: string
  userId: string
  treeType: TreeType
  treeName: string
  treeAge: number
  height: number
  state: TreeState
  season: Season
  createdAt: string
  updatedAt: string
}

export type TreeDNA = {
  treeId: string
  careerGene: string
  originGene: string
  zodiacGene: string
  color: string
  environment: string
  specialTraits: string[]
}

export type TreeStats = {
  treeId: string
  rootPower: number
  branchPower: number
  leafPower: number
  fruitPower: number
  wisdomPower: number
  updatedAt: string
}

export type TreeAsset = {
  id: string
  treeId: string
  assetType: "flower" | "fruit" | "root" | "crown" | "aura" | "bird"
  variant: string
  count: number
  sourceType?: string
  sourceId?: string
  metadata?: Record<string, unknown>
}

export type DailyGrowth = {
  id: string
  treeId: string
  date: string
  sleepHours?: number
  sportMinutes?: number
  readingMinutes?: number
  wealthAction?: WealthAction
  sleepScore: number
  sportScore: number
  readingScore: number
  wealthScore: number
  growthPoints: number
  createdAt: string
}

export type GrowthDimensionKey = "sleep" | "sport" | "reading" | "wealth"

export type GrowthSummary = {
  daysRecorded: number
  currentStreak: number
  coverageRate: number
  avgSleepScore: number
  avgSportScore: number
  avgReadingScore: number
  avgWealthScore: number
  totalGrowthPoints: number
  bestDay?: {
    date: string
    growthPoints: number
  }
  weakestDimension: {
    key: GrowthDimensionKey
    label: string
    score: number
  }
  statusText: string
  recommendation: string
}

export type WeeklyGoalInput = {
  targetSleepHours: number
  targetSportMinutes: number
  targetReadingMinutes: number
  targetWealthActions: number
}

export type WeeklyGoal = WeeklyGoalInput & {
  id: string
  treeId: string
  weekStart: string
  createdAt: string
  updatedAt: string
}

export type WeeklyGoalProgress = {
  key: GrowthDimensionKey
  label: string
  current: number
  target: number
  unit: string
  progress: number
}

export type WeeklyGoalState = {
  goal: WeeklyGoal
  progress: WeeklyGoalProgress[]
  completedCount: number
  overallProgress: number
  statusText: string
}

export type TreeLog = {
  id: string
  treeId: string
  logType: "TREE_CREATED" | "DAILY_GROWTH" | "LIFE_EVENT" | "STATE_CHANGED" | "ASSET_UNLOCKED" | "SYSTEM"
  title: string
  description: string
  metadata?: Record<string, unknown>
  createdAt: string
}

export type LifeEventType = "CAREER" | "FAMILY" | "EDUCATION" | "TRAVEL" | "HEALTH" | "WEALTH" | "RELATIONSHIP" | "ACHIEVEMENT" | "OTHER"

export type WealthAction = "NONE" | "TRACKED" | "SAVED" | "INVESTED" | "EARNED"

export type LifeEvent = {
  id: string
  treeId: string
  eventType: LifeEventType
  title: string
  description?: string
  date: string
  treeEffect?: Record<string, unknown>
  createdAt: string
}

export type LifeTreeData = {
  user?: UserProfile
  tree?: LifeTree
  dna?: TreeDNA
  stats?: TreeStats
  assets: TreeAsset[]
  dailyGrowth: DailyGrowth[]
  logs: TreeLog[]
}

export type DailyGrowthInput = {
  date: string
  sleepScore: number
  sportScore: number
  readingScore: number
  wealthScore: number
}

export type DailyGrowthMetricsInput = {
  date: string
  sleepHours: number
  sportMinutes: number
  readingMinutes: number
  wealthAction: WealthAction
}

export type DailyGrowthSubmissionInput = DailyGrowthInput & Partial<Omit<DailyGrowthMetricsInput, "date">>

export type GrowthResult = {
  growthPoints: number
  heightDelta: number
  statsDelta: {
    rootPower: number
    branchPower: number
    leafPower: number
    fruitPower: number
    wisdomPower: number
  }
}
