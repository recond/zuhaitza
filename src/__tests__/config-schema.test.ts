import { describe, it, expect } from "vitest"
import {
  zuhaitzaConfigSchema,
  profileSchema,
  themeSchema,
  linkSchema,
} from "@/types/config"

// ---------------------------------------------------------------------------
// profileSchema
// ---------------------------------------------------------------------------
describe("profileSchema", () => {
  it("accepts a minimal valid profile (name only)", () => {
    const result = profileSchema.safeParse({ name: "Ada" })
    expect(result.success).toBe(true)
  })

  it("accepts a full profile", () => {
    const result = profileSchema.safeParse({
      name: "Ada Lovelace",
      bio: "Mathematician & writer",
      avatar: "/ada.jpg",
    })
    expect(result.success).toBe(true)
  })

  it("rejects missing name", () => {
    const result = profileSchema.safeParse({ bio: "no name" })
    expect(result.success).toBe(false)
  })

  it("rejects empty name", () => {
    const result = profileSchema.safeParse({ name: "" })
    expect(result.success).toBe(false)
  })

  it("rejects name longer than 100 characters", () => {
    const result = profileSchema.safeParse({ name: "x".repeat(101) })
    expect(result.success).toBe(false)
  })

  it("accepts name at exactly 100 characters", () => {
    const result = profileSchema.safeParse({ name: "x".repeat(100) })
    expect(result.success).toBe(true)
  })

  it("rejects bio longer than 500 characters", () => {
    const result = profileSchema.safeParse({ name: "Ada", bio: "x".repeat(501) })
    expect(result.success).toBe(false)
  })

  it("accepts bio at exactly 500 characters", () => {
    const result = profileSchema.safeParse({ name: "Ada", bio: "x".repeat(500) })
    expect(result.success).toBe(true)
  })
})

// ---------------------------------------------------------------------------
// themeSchema
// ---------------------------------------------------------------------------
describe("themeSchema", () => {
  it("applies defaults when the input is empty", () => {
    const result = themeSchema.safeParse({})
    expect(result.success).toBe(true)
    if (!result.success) return
    expect(result.data.background).toBe("#ffffff")
    expect(result.data.accent).toBe("#6366f1")
    expect(result.data.font).toBe("inter")
    expect(result.data.mode).toBe("auto")
  })

  it("accepts all valid fonts", () => {
    for (const font of ["inter", "roboto", "poppins"] as const) {
      const result = themeSchema.safeParse({ font })
      expect(result.success, `font "${font}" should be valid`).toBe(true)
    }
  })

  it("rejects an unknown font", () => {
    const result = themeSchema.safeParse({ font: "comic-sans" })
    expect(result.success).toBe(false)
  })

  it("accepts all valid modes", () => {
    for (const mode of ["auto", "light", "dark"] as const) {
      const result = themeSchema.safeParse({ mode })
      expect(result.success, `mode "${mode}" should be valid`).toBe(true)
    }
  })

  it("rejects an unknown mode", () => {
    const result = themeSchema.safeParse({ mode: "system" })
    expect(result.success).toBe(false)
  })

  it("accepts valid 6-digit hex colours", () => {
    const result = themeSchema.safeParse({
      background: "#0f172a",
      accent: "#6366f1",
    })
    expect(result.success).toBe(true)
  })

  it("rejects a 3-digit hex shorthand for background", () => {
    const result = themeSchema.safeParse({ background: "#fff" })
    expect(result.success).toBe(false)
  })

  it("rejects a hex without leading # for accent", () => {
    const result = themeSchema.safeParse({ accent: "6366f1" })
    expect(result.success).toBe(false)
  })

  it("rejects a non-hex string for background", () => {
    const result = themeSchema.safeParse({ background: "red" })
    expect(result.success).toBe(false)
  })

  it("rejects a hex with 8 digits (alpha)", () => {
    const result = themeSchema.safeParse({ background: "#ffffff80" })
    expect(result.success).toBe(false)
  })

  it("accepts uppercase hex letters", () => {
    const result = themeSchema.safeParse({
      background: "#AABBCC",
      accent: "#112233",
    })
    expect(result.success).toBe(true)
  })
})

// ---------------------------------------------------------------------------
// linkSchema
// ---------------------------------------------------------------------------
describe("linkSchema", () => {
  it("accepts a minimal link (title + url)", () => {
    const result = linkSchema.safeParse({
      title: "GitHub",
      url: "https://github.com/user",
    })
    expect(result.success).toBe(true)
  })

  it("accepts a link with an optional icon", () => {
    const result = linkSchema.safeParse({
      title: "GitHub",
      url: "https://github.com/user",
      icon: "github",
    })
    expect(result.success).toBe(true)
  })

  it("rejects missing title", () => {
    const result = linkSchema.safeParse({ url: "https://example.com" })
    expect(result.success).toBe(false)
  })

  it("rejects empty title", () => {
    const result = linkSchema.safeParse({ title: "", url: "https://example.com" })
    expect(result.success).toBe(false)
  })

  it("rejects title longer than 80 characters", () => {
    const result = linkSchema.safeParse({
      title: "x".repeat(81),
      url: "https://example.com",
    })
    expect(result.success).toBe(false)
  })

  it("accepts title at exactly 80 characters", () => {
    const result = linkSchema.safeParse({
      title: "x".repeat(80),
      url: "https://example.com",
    })
    expect(result.success).toBe(true)
  })

  it("rejects missing url", () => {
    const result = linkSchema.safeParse({ title: "GitHub" })
    expect(result.success).toBe(false)
  })

  it("rejects a relative URL", () => {
    const result = linkSchema.safeParse({ title: "Home", url: "/about" })
    expect(result.success).toBe(false)
  })

  it("rejects a bare hostname without protocol", () => {
    const result = linkSchema.safeParse({ title: "Site", url: "github.com" })
    expect(result.success).toBe(false)
  })

  it("rejects an obviously malformed URL", () => {
    const result = linkSchema.safeParse({ title: "Bad", url: "not-a-url" })
    expect(result.success).toBe(false)
  })

  it("accepts http:// URLs", () => {
    const result = linkSchema.safeParse({
      title: "Insecure",
      url: "http://example.com",
    })
    expect(result.success).toBe(true)
  })

  it("accepts mailto: URLs", () => {
    const result = linkSchema.safeParse({
      title: "Email",
      url: "mailto:user@example.com",
    })
    expect(result.success).toBe(true)
  })

  it("rejects javascript: URLs", () => {
    const result = linkSchema.safeParse({
      title: "XSS",
      url: "javascript:alert(1)",
    })
    expect(result.success).toBe(false)
  })

  it("rejects data: URLs", () => {
    const result = linkSchema.safeParse({
      title: "Data",
      url: "data:text/html,<h1>hi</h1>",
    })
    expect(result.success).toBe(false)
  })
})

// ---------------------------------------------------------------------------
// zuhaitzaConfigSchema
// ---------------------------------------------------------------------------
describe("zuhaitzaConfigSchema", () => {
  const validConfig = {
    profile: { name: "Ada" },
    theme: { background: "#ffffff", accent: "#6366f1", font: "inter", mode: "light" },
    links: [{ title: "GitHub", url: "https://github.com/user", icon: "github" }],
  }

  it("accepts a fully valid config", () => {
    const result = zuhaitzaConfigSchema.safeParse(validConfig)
    expect(result.success).toBe(true)
  })

  it("applies theme defaults when theme key is omitted", () => {
    const result = zuhaitzaConfigSchema.safeParse({ profile: { name: "Ada" } })
    expect(result.success).toBe(true)
    if (!result.success) return
    expect(result.data.theme.background).toBe("#ffffff")
    expect(result.data.theme.accent).toBe("#6366f1")
    expect(result.data.theme.mode).toBe("auto")
  })

  it("defaults links to an empty array when omitted", () => {
    const result = zuhaitzaConfigSchema.safeParse({ profile: { name: "Ada" } })
    expect(result.success).toBe(true)
    if (!result.success) return
    expect(result.data.links).toEqual([])
  })

  it("rejects a config with no profile", () => {
    const result = zuhaitzaConfigSchema.safeParse({
      links: [{ title: "GitHub", url: "https://github.com" }],
    })
    expect(result.success).toBe(false)
  })

  it("rejects a config with an invalid hex in theme.background", () => {
    const result = zuhaitzaConfigSchema.safeParse({
      ...validConfig,
      theme: { ...validConfig.theme, background: "white" },
    })
    expect(result.success).toBe(false)
  })

  it("rejects a config with an invalid URL in a link", () => {
    const result = zuhaitzaConfigSchema.safeParse({
      ...validConfig,
      links: [{ title: "Bad", url: "not-a-url" }],
    })
    expect(result.success).toBe(false)
  })

  it("rejects a config with an invalid font in theme", () => {
    const result = zuhaitzaConfigSchema.safeParse({
      ...validConfig,
      theme: { ...validConfig.theme, font: "arial" },
    })
    expect(result.success).toBe(false)
  })

  it("accepts multiple links", () => {
    const result = zuhaitzaConfigSchema.safeParse({
      ...validConfig,
      links: [
        { title: "GitHub", url: "https://github.com" },
        { title: "Twitter", url: "https://twitter.com" },
      ],
    })
    expect(result.success).toBe(true)
    if (!result.success) return
    expect(result.data.links).toHaveLength(2)
  })

  it("rejects if any link in the array is invalid", () => {
    const result = zuhaitzaConfigSchema.safeParse({
      ...validConfig,
      links: [
        { title: "Good", url: "https://example.com" },
        { title: "Bad" }, // missing url
      ],
    })
    expect(result.success).toBe(false)
  })
})
