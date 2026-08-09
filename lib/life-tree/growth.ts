import type { DailyGrowthInput, DailyGrowthMetricsInput, GrowthResult } from "./types"

export function convertMetricsToScores(input: DailyGrowthMetricsInput): DailyGrowthInput {
  return {
    date: input.date,
    sleepScore: scoreSleep(input.sleepHours),
    sportScore: scoreSport(input.sportMinutes),
    readingScore: scoreReading(input.readingMinutes),
    wealthScore: scoreWealth(input.wealthAction),
  }
}

export function calculateDailyGrowth(input: DailyGrowthInput): GrowthResult {
  const rootPower = input.sleepScore * 0.35
  const branchPower = input.sportScore * 0.3
  const wisdomPower = input.readingScore * 0.2
  const fruitPower = input.wealthScore * 0.15
  const growthPoints = rootPower + branchPower + wisdomPower + fruitPower

  return {
    growthPoints: round(growthPoints),
    heightDelta: round(growthPoints * 0.0004, 4),
    statsDelta: {
      rootPower: round(rootPower),
      branchPower: round(branchPower),
      leafPower: round(growthPoints * 0.1),
      fruitPower: round(fruitPower),
      wisdomPower: round(wisdomPower),
    },
  }
}

export function round(value: number, digits = 1) {
  return Number(value.toFixed(digits))
}

function scoreSleep(hours: number) {
  if (hours <= 0) return 0
  if (hours < 5) return Math.round(hours * 10)
  if (hours <= 8) return Math.round(70 + (hours - 5) * 10)
  if (hours <= 9) return 95
  return Math.max(65, Math.round(95 - (hours - 9) * 10))
}

function scoreSport(minutes: number) {
  return Math.min(100, Math.round((Math.max(minutes, 0) / 45) * 100))
}

function scoreReading(minutes: number) {
  return Math.min(100, Math.round((Math.max(minutes, 0) / 60) * 100))
}

function scoreWealth(action: DailyGrowthMetricsInput["wealthAction"]) {
  const scores: Record<DailyGrowthMetricsInput["wealthAction"], number> = {
    NONE: 20,
    TRACKED: 55,
    SAVED: 75,
    INVESTED: 90,
    EARNED: 100,
  }

  return scores[action]
}
