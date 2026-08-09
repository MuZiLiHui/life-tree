import type { TreeDNA, UserProfile } from "./types"

export function generateTreeDNA(user: UserProfile, treeId: string): TreeDNA {
  return {
    treeId,
    careerGene: mapCareerToGene(user.career),
    originGene: mapOriginToGene(user.origin),
    zodiacGene: user.zodiac.toLowerCase(),
    color: mapZodiacToColor(user.zodiac),
    environment: mapOriginToEnvironment(user.origin),
    specialTraits: buildSpecialTraits(user),
  }
}

export function generateTreeName(dna: TreeDNA) {
  if (dna.environment === "cloud_forest") return "云雾智慧杉"
  if (dna.careerGene === "creator_gene") return "星光灵感树"
  return "晨光生命树"
}

function mapCareerToGene(career: string) {
  if (career.includes("程序") || career.includes("工程") || career.toLowerCase().includes("engineer")) return "engineer_gene"
  if (career.includes("设计") || career.includes("创作") || career.toLowerCase().includes("design")) return "creator_gene"
  if (career.includes("教师") || career.includes("教育")) return "mentor_gene"
  return "explorer_gene"
}

function mapOriginToGene(origin: string) {
  if (origin.includes("四川") || origin.includes("云南") || origin.includes("贵州")) return "southwest_mountain_gene"
  if (origin.includes("上海") || origin.includes("北京") || origin.includes("深圳")) return "city_light_gene"
  return "homeland_gene"
}

function mapOriginToEnvironment(origin: string) {
  if (origin.includes("四川") || origin.includes("云南") || origin.includes("贵州")) return "cloud_forest"
  if (origin.includes("上海") || origin.includes("北京") || origin.includes("深圳")) return "urban_garden"
  return "quiet_valley"
}

function mapZodiacToColor(zodiac: string) {
  if (["Pisces", "Aquarius", "Cancer"].includes(zodiac)) return "blue_glow"
  if (["Aries", "Leo", "Sagittarius"].includes(zodiac)) return "golden_warmth"
  if (["Taurus", "Virgo", "Capricorn"].includes(zodiac)) return "moss_green"
  return "silver_breeze"
}

function buildSpecialTraits(user: UserProfile) {
  const traits = ["guardian_bird"]
  if (mapCareerToGene(user.career) === "engineer_gene") traits.push("blue_glow")
  if (mapOriginToEnvironment(user.origin) === "cloud_forest") traits.push("morning_mist")
  return traits
}
