export function getAgeStage(age: number) {
  if (age <= 5) return "0_5"
  if (age <= 10) return "6_10"
  if (age <= 15) return "11_15"
  if (age <= 20) return "16_20"
  if (age <= 25) return "21_25"
  if (age <= 30) return "26_30"
  if (age <= 35) return "31_35"
  if (age <= 40) return "36_40"
  if (age <= 45) return "41_45"
  if (age <= 50) return "46_50"
  if (age <= 60) return "51_60"
  return "60_PLUS"
}

export function getAgeStageName(age: number) {
  const labels: Record<string, string> = {
    "0_5": "萌芽",
    "6_10": "成长",
    "11_15": "分枝",
    "16_20": "扎根",
    "21_25": "扩张",
    "26_30": "成熟",
    "31_35": "结果",
    "36_40": "深根",
    "41_45": "庇护",
    "46_50": "智慧",
    "51_60": "传承",
    "60_PLUS": "古树",
  }

  return labels[getAgeStage(age)]
}
