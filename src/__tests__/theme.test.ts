import { describe, it, expect } from "vitest"
import {
  hexToRgb,
  getLuminance,
  getContrastingFg,
  shadeHex,
  buildCssBlock,
} from "@/lib/theme"
import type { ZuhaitzaTheme } from "@/types/config"

// ---------------------------------------------------------------------------
// hexToRgb
// ---------------------------------------------------------------------------
describe("hexToRgb", () => {
  it("parses pure black", () => {
    expect(hexToRgb("#000000")).toEqual([0, 0, 0])
  })

  it("parses pure white", () => {
    expect(hexToRgb("#ffffff")).toEqual([255, 255, 255])
  })

  it("parses a mid-range colour", () => {
    expect(hexToRgb("#6366f1")).toEqual([99, 102, 241])
  })

  it("is case-insensitive (uppercase)", () => {
    expect(hexToRgb("#AABBCC")).toEqual([170, 187, 204])
  })
})

// ---------------------------------------------------------------------------
// getLuminance
// ---------------------------------------------------------------------------
describe("getLuminance", () => {
  it("returns 0 for pure black", () => {
    expect(getLuminance("#000000")).toBeCloseTo(0, 10)
  })

  it("returns 1 for pure white", () => {
    expect(getLuminance("#ffffff")).toBeCloseTo(1, 5)
  })

  it("returns a value in [0, 1] for arbitrary colours", () => {
    const lum = getLuminance("#6366f1")
    expect(lum).toBeGreaterThanOrEqual(0)
    expect(lum).toBeLessThanOrEqual(1)
  })

  it("green (#00ff00) has higher luminance than blue (#0000ff)", () => {
    expect(getLuminance("#00ff00")).toBeGreaterThan(getLuminance("#0000ff"))
  })
})

// ---------------------------------------------------------------------------
// getContrastingFg
// ---------------------------------------------------------------------------
describe("getContrastingFg", () => {
  it("returns dark foreground for pure white background", () => {
    expect(getContrastingFg("#ffffff")).toBe("#111111")
  })

  it("returns light foreground for pure black background", () => {
    expect(getContrastingFg("#000000")).toBe("#f5f5f5")
  })

  it("returns dark foreground for a light pastel background", () => {
    // #f0f0f0 is clearly light
    expect(getContrastingFg("#f0f0f0")).toBe("#111111")
  })

  it("returns light foreground for a dark navy background", () => {
    // #0f172a is the default dark background in the example config
    expect(getContrastingFg("#0f172a")).toBe("#f5f5f5")
  })

  it("uses the luminance threshold of 0.179 correctly (boundary just above)", () => {
    // #787878 has luminance ≈ 0.2158 which is > 0.179 → dark fg
    expect(getContrastingFg("#787878")).toBe("#111111")
  })

  it("uses the luminance threshold of 0.179 correctly (boundary just below)", () => {
    // #6b6b6b has luminance ≈ 0.1593 which is < 0.179 → light fg
    expect(getContrastingFg("#6b6b6b")).toBe("#f5f5f5")
  })
})

// ---------------------------------------------------------------------------
// shadeHex
// ---------------------------------------------------------------------------
describe("shadeHex", () => {
  it("lightens a colour by a positive amount", () => {
    expect(shadeHex("#000000", 30)).toBe("#1e1e1e")
  })

  it("darkens a colour by a negative amount", () => {
    expect(shadeHex("#ffffff", -30)).toBe("#e1e1e1")
  })

  it("clamps at 0 (does not go negative)", () => {
    expect(shadeHex("#000000", -50)).toBe("#000000")
  })

  it("clamps at 255 (does not exceed 0xff)", () => {
    expect(shadeHex("#ffffff", 50)).toBe("#ffffff")
  })

  it("applies amount per channel independently — each channel clamps", () => {
    // R=0x0a(10)+80=90, G=0xc8(200)+80=255(clamped), B=0x64(100)+80=180
    expect(shadeHex("#0ac864", 80)).toBe("#5affb4")
  })

  it("zero amount returns the same colour", () => {
    expect(shadeHex("#6366f1", 0)).toBe("#6366f1")
  })

  it("output is always a valid 7-char hex string", () => {
    const result = shadeHex("#0a0b0c", 15)
    expect(result).toMatch(/^#[0-9a-f]{6}$/)
  })
})

// ---------------------------------------------------------------------------
// buildCssBlock
// ---------------------------------------------------------------------------
describe("buildCssBlock", () => {
  const baseTheme: ZuhaitzaTheme = {
    background: "#ffffff",
    accent: "#6366f1",
    font: "inter",
    mode: "light",
  }

  // -- light mode ------------------------------------------------------------
  describe('mode: "light"', () => {
    it("wraps vars in a single html block", () => {
      const css = buildCssBlock({ ...baseTheme, mode: "light" })
      expect(css).toMatch(/^html \{/)
      expect(css).not.toContain("@media")
    })

    it("contains all four CSS custom properties", () => {
      const css = buildCssBlock({ ...baseTheme, mode: "light" })
      expect(css).toContain("--zh-bg:")
      expect(css).toContain("--zh-fg:")
      expect(css).toContain("--zh-accent:")
      expect(css).toContain("--zh-accent-hover:")
    })

    it("sets --zh-bg to the supplied background colour", () => {
      const css = buildCssBlock({ ...baseTheme, mode: "light" })
      expect(css).toContain("--zh-bg: #ffffff;")
    })

    it("sets --zh-fg to dark for a white background", () => {
      const css = buildCssBlock({ ...baseTheme, mode: "light" })
      expect(css).toContain("--zh-fg: #111111;")
    })

    it("sets --zh-accent to the supplied accent colour", () => {
      const css = buildCssBlock({ ...baseTheme, mode: "light" })
      expect(css).toContain("--zh-accent: #6366f1;")
    })

    it("darkens accent-hover when accent is bright (luminance > 0.3)", () => {
      // #ffff00 is extremely bright → hover should be darkened
      const css = buildCssBlock({ ...baseTheme, mode: "light", accent: "#ffff00" })
      // The hover value should be darker (same formula: shadeHex(accent, -30))
      const expected = shadeHex("#ffff00", -30)
      expect(css).toContain(`--zh-accent-hover: ${expected};`)
    })

    it("lightens accent-hover when accent is dark (luminance ≤ 0.3)", () => {
      // #000000 is extremely dark → hover should be lightened
      const css = buildCssBlock({ ...baseTheme, mode: "light", accent: "#000000" })
      const expected = shadeHex("#000000", 30)
      expect(css).toContain(`--zh-accent-hover: ${expected};`)
    })
  })

  // -- dark mode -------------------------------------------------------------
  describe('mode: "dark"', () => {
    it("wraps vars in a single html block", () => {
      const css = buildCssBlock({ ...baseTheme, mode: "dark" })
      expect(css).toMatch(/^html \{/)
      expect(css).not.toContain("@media")
    })

    it("auto-darkens a light background for dark mode", () => {
      // background #ffffff → luminance ≥ 0.1 → should be shaded by -120
      const css = buildCssBlock({ ...baseTheme, mode: "dark", background: "#ffffff" })
      const expectedBg = shadeHex("#ffffff", -120)
      expect(css).toContain(`--zh-bg: ${expectedBg};`)
    })

    it("preserves an already-dark background as-is", () => {
      // background #050505 → luminance < 0.1 → kept unchanged
      const css = buildCssBlock({ ...baseTheme, mode: "dark", background: "#050505" })
      expect(css).toContain("--zh-bg: #050505;")
    })

    it("sets --zh-fg to light when the dark bg is very dark", () => {
      const css = buildCssBlock({ ...baseTheme, mode: "dark", background: "#000000" })
      expect(css).toContain("--zh-fg: #f5f5f5;")
    })
  })

  // -- auto mode -------------------------------------------------------------
  describe('mode: "auto"', () => {
    it("contains both an html block and a @media block", () => {
      const css = buildCssBlock({ ...baseTheme, mode: "auto" })
      expect(css).toContain("html {")
      expect(css).toContain("@media (prefers-color-scheme: dark)")
    })

    it("the @media block wraps an indented html selector", () => {
      const css = buildCssBlock({ ...baseTheme, mode: "auto" })
      expect(css).toContain("@media (prefers-color-scheme: dark) {")
      expect(css).toContain("  html {")
    })

    it("the light vars appear outside the media query", () => {
      const css = buildCssBlock({ ...baseTheme, mode: "auto" })
      // Split on @media and check the first chunk has light vars
      const [lightPart] = css.split("@media")
      expect(lightPart).toContain("--zh-bg: #ffffff;")
    })

    it("the dark vars appear inside the media query", () => {
      const css = buildCssBlock({ ...baseTheme, mode: "auto" })
      const darkBg = shadeHex("#ffffff", -120)
      const [, darkPart] = css.split("@media")
      expect(darkPart).toContain(`--zh-bg: ${darkBg};`)
    })

    it("dark vars inside media are double-indented", () => {
      const css = buildCssBlock({ ...baseTheme, mode: "auto" })
      // Each CSS var inside the media block should be indented with 4 spaces
      expect(css).toMatch(/\n {4}--zh-bg:/)
    })
  })
})
