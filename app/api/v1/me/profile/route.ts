import { NextResponse } from "next/server"
import { ProfileSchema } from "@/lib/life-tree/schemas"
import { upsertProfile } from "@/lib/life-tree/tree-service"

export async function POST(request: Request) {
  const parsed = ProfileSchema.safeParse(await request.json())

  if (!parsed.success) {
    return NextResponse.json({ error: { code: "INVALID_PROFILE", message: "用户资料不完整。" } }, { status: 400 })
  }

  const user = await upsertProfile(parsed.data)
  return NextResponse.json({ user })
}
