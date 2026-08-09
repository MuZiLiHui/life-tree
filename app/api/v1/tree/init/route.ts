import { NextResponse } from "next/server"
import { InitTreeSchema } from "@/lib/life-tree/schemas"
import { initTree } from "@/lib/life-tree/tree-service"

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}))
  const parsed = InitTreeSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: { code: "INVALID_TREE_NAME", message: "树名格式不正确。" } }, { status: 400 })
  }

  const result = await initTree(parsed.data.treeName)
  return NextResponse.json(result)
}
