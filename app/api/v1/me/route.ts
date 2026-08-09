import { NextResponse } from "next/server"
import { getOnboardingState } from "@/lib/life-tree/tree-service"

export async function GET() {
  const state = await getOnboardingState()
  return NextResponse.json({ user: state.user, hasProfile: state.hasProfile, hasTree: state.hasTree })
}
