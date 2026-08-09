import { NextResponse } from "next/server"
import { UpdateTreeSchema } from "@/lib/life-tree/schemas"
import { updateTreeProfile } from "@/lib/life-tree/tree-service"

export async function PATCH(request: Request) {
  const parsed = UpdateTreeSchema.safeParse(await request.json())

  if (!parsed.success) {
    return NextResponse.json({ error: { code: "INVALID_TREE_NAME", message: "树名格式不正确。" } }, { status: 400 })
  }

  const result = await updateTreeProfile(parsed.data)

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 409 })
  }

  return NextResponse.json(result)
}
