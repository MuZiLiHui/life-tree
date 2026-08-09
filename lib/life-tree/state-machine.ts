import type { TreeState } from "./types"

type EvaluateTreeStateInput = {
  treeAge: number
  currentState: TreeState
  rootPower: number
  fruitPower: number
  wisdomPower: number
}

export function evaluateTreeState(input: EvaluateTreeStateInput) {
  let newState: TreeState = "SEEDLING"

  if (input.treeAge >= 12) newState = "YOUNG"
  if (input.treeAge >= 25 && input.rootPower >= 70) newState = "MATURE"
  if (input.treeAge >= 50 && input.wisdomPower >= 80) newState = "OLD"
  if (input.treeAge >= 60 && input.wisdomPower >= 90 && input.fruitPower >= 80) {
    newState = "FOREST"
  }

  return {
    stateChanged: newState !== input.currentState,
    oldState: input.currentState,
    newState,
  }
}

export const treeStateLabels: Record<TreeState, string> = {
  SEEDLING: "幼苗",
  YOUNG: "青年树",
  MATURE: "成熟树",
  OLD: "古树",
  FOREST: "森林",
}
