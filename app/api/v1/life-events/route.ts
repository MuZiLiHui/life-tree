import { NextResponse } from "next/server"
import { LifeEventSchema } from "@/lib/life-tree/schemas"
import { addLifeEvent, deleteLifeEvent, getLifeEvents, updateLifeEvent } from "@/lib/life-tree/tree-service"

export async function GET(request: Request) {
  const url = new URL(request.url)
  const limit = Number(url.searchParams.get("limit") ?? "20")
  const items = await getLifeEvents(Number.isFinite(limit) ? limit : 20)

  return NextResponse.json({ items })
}

export async function POST(request: Request) {
  const parsed = LifeEventSchema.safeParse(await request.json())

  if (!parsed.success) {
    return NextResponse.json({ error: { code: "INVALID_LIFE_EVENT", message: "人生事件信息不完整。" } }, { status: 400 })
  }

  const result = await addLifeEvent(parsed.data)

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 409 })
  }

  return NextResponse.json(result)
}

export async function PATCH(request: Request) {
  const body = await request.json()
  const parsed = LifeEventSchema.safeParse(body)

  if (!body.id || !parsed.success) {
    return NextResponse.json({ error: { code: "INVALID_LIFE_EVENT", message: "人生事件信息不完整。" } }, { status: 400 })
  }

  const result = await updateLifeEvent(body.id, parsed.data)

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 404 })
  }

  return NextResponse.json(result)
}

export async function DELETE(request: Request) {
  const url = new URL(request.url)
  const id = url.searchParams.get("id")

  if (!id) {
    return NextResponse.json({ error: { code: "LIFE_EVENT_ID_REQUIRED", message: "缺少人生事件 ID。" } }, { status: 400 })
  }

  const result = await deleteLifeEvent(id)

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 404 })
  }

  return NextResponse.json(result)
}
