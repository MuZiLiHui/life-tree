import { NextResponse } from "next/server"
import { exportLifeTreeData } from "@/lib/life-tree/tree-service"

export const dynamic = "force-dynamic"

export async function GET() {
  const backup = await exportLifeTreeData()
  if (!backup) {
    return NextResponse.json(
      { error: { code: "PROFILE_NOT_FOUND", message: "请先完成主人信息绑定。" } },
      { status: 404 },
    )
  }

  const date = new Date().toISOString().slice(0, 10)
  return new NextResponse(JSON.stringify(backup, null, 2), {
    headers: {
      "Cache-Control": "no-store",
      "Content-Disposition": `attachment; filename="life-tree-backup-${date}.json"`,
      "Content-Type": "application/json; charset=utf-8",
    },
  })
}
