import { NextResponse } from "next/server"
import { DailyGrowthSchema } from "@/lib/life-tree/schemas"
import { convertMetricsToScores } from "@/lib/life-tree/growth"
import { getDailyGrowthByDate, getDailyGrowthHistory, submitDailyGrowth } from "@/lib/life-tree/tree-service"

export async function GET(request: Request) {
  const url = new URL(request.url)
  const date = url.searchParams.get("date")

  if (date) {
    const item = await getDailyGrowthByDate(date)
    return NextResponse.json({ item })
  }

  const days = Number(url.searchParams.get("days") ?? "7")
  const result = await getDailyGrowthHistory(Number.isFinite(days) ? days : 7)

  return NextResponse.json(result)
}

export async function POST(request: Request) {
  const parsed = DailyGrowthSchema.safeParse(await request.json())

  if (!parsed.success) {
    return NextResponse.json({ error: { code: "INVALID_SCORE_RANGE", message: "成长分数必须是 0-100 的整数。" } }, { status: 400 })
  }

  const input = parsed.data.sleepHours !== undefined
    ? {
        ...convertMetricsToScores({
          date: parsed.data.date,
          sleepHours: parsed.data.sleepHours,
          sportMinutes: parsed.data.sportMinutes ?? 0,
          readingMinutes: parsed.data.readingMinutes ?? 0,
          wealthAction: parsed.data.wealthAction ?? "NONE",
        }),
        sleepHours: parsed.data.sleepHours,
        sportMinutes: parsed.data.sportMinutes ?? 0,
        readingMinutes: parsed.data.readingMinutes ?? 0,
        wealthAction: parsed.data.wealthAction ?? "NONE",
      }
    : {
        date: parsed.data.date,
        sleepScore: parsed.data.sleepScore ?? 0,
        sportScore: parsed.data.sportScore ?? 0,
        readingScore: parsed.data.readingScore ?? 0,
        wealthScore: parsed.data.wealthScore ?? 0,
      }

  const result = await submitDailyGrowth(input)

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 409 })
  }

  return NextResponse.json(result)
}
