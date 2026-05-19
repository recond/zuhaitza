import fs from "node:fs"
import path from "node:path"
import { zuhaitzaConfigSchema, type ZuhaitzaConfig } from "@/types/config"

let cached: ZuhaitzaConfig | null = null

export function getConfig(): ZuhaitzaConfig {
  if (cached) return cached
  const filePath = path.join(process.cwd(), "zuhaitza.config.json")
  const raw = fs.readFileSync(filePath, "utf-8")
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch (e) {
    throw new Error(`zuhaitza.config.json contains invalid JSON: ${(e as Error).message}`)
  }
  const result = zuhaitzaConfigSchema.safeParse(parsed)
  if (!result.success) {
    throw new Error(`zuhaitza.config.json is invalid:\n${result.error.message}`)
  }
  cached = result.data
  return cached
}
