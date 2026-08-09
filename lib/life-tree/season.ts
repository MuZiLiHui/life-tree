import type { Season } from "./types"

export function getCurrentSeason(date = new Date()): Season {
  const month = date.getMonth() + 1
  if (month >= 3 && month <= 5) return "SPRING"
  if (month >= 6 && month <= 8) return "SUMMER"
  if (month >= 9 && month <= 11) return "AUTUMN"
  return "WINTER"
}

export const seasonLabels: Record<Season, string> = {
  SPRING: "春季",
  SUMMER: "夏季",
  AUTUMN: "秋季",
  WINTER: "冬季",
}
