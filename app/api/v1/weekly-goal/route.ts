import { NextResponse } from "next/server"
import { WeeklyGoalSchema } from "@/lib/life-tree/schemas"
import { getWeeklyGoalState, upsertWeeklyGoal } from "@/lib/life-tree/tree-service"

export async function GET() {
  const state = await getWeeklyGoalState()
  return NextResponse.json({ state })
}

export async function PATCH(request: Request) {
  const parsed = WeeklyGoalSchema.safeParse(await request.json())

  if (!parsed.success) {
    return NextResponse.json({ error: { code: "INVALID_WEEKLY_GOAL", message: "本周目标格式不正确。" } }, { status: 400 })
  }

  const result = await upsertWeeklyGoal(parsed.data)

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 409 })
  }

  return NextResponse.json(result)
}
