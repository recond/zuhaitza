import { describe, it, expect, vi, beforeEach } from "vitest"

// ---------------------------------------------------------------------------
// Mock the Node built-ins BEFORE importing the module under test so that
// the module-level `cached` variable is reset between test runs too.
// ---------------------------------------------------------------------------
vi.mock("node:fs")
vi.mock("node:path", async (importOriginal) => {
  const actual = await importOriginal<typeof import("node:path")>()
  return {
    ...actual,
    join: (...parts: string[]) => parts.join("/"),
  }
})

import fs from "node:fs"
import { getConfig } from "@/lib/config"

const validConfigJson = JSON.stringify({
  profile: { name: "Ada Lovelace", bio: "Mathematician" },
  theme: { background: "#0f172a", accent: "#6366f1", font: "inter", mode: "auto" },
  links: [{ title: "GitHub", url: "https://github.com/ada", icon: "github" }],
})

// We need to reset the module's `cached` variable between tests. The easiest
// way is to re-import the module fresh each time via resetModules.
beforeEach(() => {
  vi.resetModules()
  vi.restoreAllMocks()
})

describe("getConfig()", () => {
  it("returns a parsed config from a valid JSON file", async () => {
    vi.mocked(fs.readFileSync).mockReturnValue(validConfigJson)

    // Re-import so `cached` is null
    const { getConfig: freshGetConfig } = await import("@/lib/config")
    const config = freshGetConfig()

    expect(config.profile.name).toBe("Ada Lovelace")
    expect(config.theme.accent).toBe("#6366f1")
    expect(config.links).toHaveLength(1)
    expect(config.links[0]!.title).toBe("GitHub")
  })

  it("applies theme defaults when theme key is absent from JSON", async () => {
    vi.mocked(fs.readFileSync).mockReturnValue(
      JSON.stringify({ profile: { name: "Ada" } })
    )

    const { getConfig: freshGetConfig } = await import("@/lib/config")
    const config = freshGetConfig()

    expect(config.theme.background).toBe("#ffffff")
    expect(config.theme.mode).toBe("auto")
  })

  it("throws when the file is missing (readFileSync throws)", async () => {
    vi.mocked(fs.readFileSync).mockImplementation(() => {
      throw new Error("ENOENT: no such file or directory")
    })

    const { getConfig: freshGetConfig } = await import("@/lib/config")
    expect(() => freshGetConfig()).toThrow("ENOENT")
  })

  it("throws with a descriptive message when config is invalid", async () => {
    // Missing required `profile.name`
    vi.mocked(fs.readFileSync).mockReturnValue(
      JSON.stringify({ profile: {}, links: [] })
    )

    const { getConfig: freshGetConfig } = await import("@/lib/config")
    expect(() => freshGetConfig()).toThrow("zuhaitza.config.json is invalid")
  })

  it("throws when theme contains an invalid hex colour", async () => {
    vi.mocked(fs.readFileSync).mockReturnValue(
      JSON.stringify({
        profile: { name: "Ada" },
        theme: { background: "white", accent: "#6366f1" },
      })
    )

    const { getConfig: freshGetConfig } = await import("@/lib/config")
    expect(() => freshGetConfig()).toThrow("zuhaitza.config.json is invalid")
  })

  it("throws when a link has an invalid URL", async () => {
    vi.mocked(fs.readFileSync).mockReturnValue(
      JSON.stringify({
        profile: { name: "Ada" },
        links: [{ title: "Bad", url: "not-a-url" }],
      })
    )

    const { getConfig: freshGetConfig } = await import("@/lib/config")
    expect(() => freshGetConfig()).toThrow("zuhaitza.config.json is invalid")
  })

  it("caches the result — readFileSync is called only once across two calls", async () => {
    vi.mocked(fs.readFileSync).mockReturnValue(validConfigJson)

    const { getConfig: freshGetConfig } = await import("@/lib/config")

    // Clear any call count from the import itself, then count only our calls
    vi.mocked(fs.readFileSync).mockClear()

    freshGetConfig()
    freshGetConfig()

    expect(fs.readFileSync).toHaveBeenCalledTimes(1)
  })
})
