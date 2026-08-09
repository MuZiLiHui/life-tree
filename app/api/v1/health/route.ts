import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export const dynamic = "force-dynamic"

export async function GET() {
  const checkedAt = new Date().toISOString()

  try {
    await prisma.$queryRaw`SELECT 1`
    return NextResponse.json(
      {
        status: "ok",
        checks: { app: "ok", database: "ok" },
        checkedAt,
      },
      { headers: { "Cache-Control": "no-store" } },
    )
  } catch {
    return NextResponse.json(
      {
        status: "unavailable",
        checks: { app: "ok", database: "unavailable" },
        checkedAt,
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    )
  }
}
