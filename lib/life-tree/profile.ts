export function calculateAge(birthday: string, now = new Date()) {
  const birth = new Date(`${birthday}T00:00:00`)
  let age = now.getFullYear() - birth.getFullYear()
  const monthDiff = now.getMonth() - birth.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) age -= 1
  return Math.max(age, 0)
}

export function getZodiac(birthday: string) {
  const [, monthPart, dayPart] = birthday.split("-")
  const month = Number(monthPart)
  const day = Number(dayPart)
  const signs = [
    ["Capricorn", 20], ["Aquarius", 19], ["Pisces", 21], ["Aries", 20],
    ["Taurus", 21], ["Gemini", 21], ["Cancer", 23], ["Leo", 23],
    ["Virgo", 23], ["Libra", 23], ["Scorpio", 22], ["Sagittarius", 22], ["Capricorn", 32],
  ] as const

  return day < signs[month - 1][1] ? signs[month - 1][0] : signs[month][0]
}
