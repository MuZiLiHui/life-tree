import { mkdir, readFile, writeFile } from "fs/promises"
import path from "path"
import type { LifeTreeData } from "@/lib/life-tree/types"

const dataDir = path.join(process.cwd(), "data")
const dataPath = path.join(dataDir, "life-tree.json")

const emptyData: LifeTreeData = {
  assets: [],
  dailyGrowth: [],
  logs: [],
}

export async function readLifeTreeData(): Promise<LifeTreeData> {
  try {
    const raw = await readFile(dataPath, "utf8")
    return JSON.parse(raw) as LifeTreeData
  } catch {
    return structuredClone(emptyData)
  }
}

export async function writeLifeTreeData(data: LifeTreeData) {
  await mkdir(dataDir, { recursive: true })
  await writeFile(dataPath, JSON.stringify(data, null, 2), "utf8")
}

export async function updateLifeTreeData<T>(updater: (data: LifeTreeData) => T | Promise<T>) {
  const data = await readLifeTreeData()
  const result = await updater(data)
  await writeLifeTreeData(data)
  return result
}
