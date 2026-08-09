import { NextResponse } from "next/server"
import { getTreeLogs } from "@/lib/life-tree/tree-service"

export async function GET(request: Request) {
  const url = new URL(request.url)
  const limit = Number(url.searchParams.get("limit") ?? "20")
  const kindParam = url.searchParams.get("kind")
  const kind = kindParam === "tree_diary" ? kindParam : undefined
  const logs = await getTreeLogs(Number.isFinite(limit) ? limit : 20, kind)
  return NextResponse.json({ items: logs })
}
