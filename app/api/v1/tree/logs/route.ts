import { NextResponse } from "next/server"
import { getTreeLogs } from "@/lib/life-tree/tree-service"

export async function GET(request: Request) {
  const url = new URL(request.url)
  const limit = Number(url.searchParams.get("limit") ?? "20")
  const logs = await getTreeLogs(Number.isFinite(limit) ? limit : 20)
  return NextResponse.json({ items: logs })
}
