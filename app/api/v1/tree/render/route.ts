import { NextResponse } from "next/server"
import { getTreeRender } from "@/lib/life-tree/tree-service"

export async function GET() {
  const render = await getTreeRender()
  return NextResponse.json(render)
}
