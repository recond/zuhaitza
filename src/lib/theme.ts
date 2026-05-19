import type { ZuhaitzaTheme } from "@/types/config"

export function hexToRgb(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return [r, g, b]
}

export function getLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex)
  const linearize = (c: number) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b)
}

export function getContrastingFg(bg: string): string {
  return getLuminance(bg) > 0.179 ? "#111111" : "#f5f5f5"
}

export function shadeHex(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex)
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)))
  const nr = clamp(r + amount)
  const ng = clamp(g + amount)
  const nb = clamp(b + amount)
  return `#${nr.toString(16).padStart(2, "0")}${ng.toString(16).padStart(2, "0")}${nb.toString(16).padStart(2, "0")}`
}

function buildVars(bg: string, accent: string): string {
  const fg = getContrastingFg(bg)
  // For hover: lighten if dark accent, darken if light accent
  const accentLuminance = getLuminance(accent)
  const hoverAmount = accentLuminance > 0.3 ? -30 : 30
  const accentHover = shadeHex(accent, hoverAmount)
  return [
    `  --zh-bg: ${bg};`,
    `  --zh-fg: ${fg};`,
    `  --zh-accent: ${accent};`,
    `  --zh-accent-hover: ${accentHover};`,
  ].join("\n")
}

function buildDarkVars(bg: string, accent: string): string {
  // Derive a sensible dark background: if the user-specified bg is already dark, use it;
  // otherwise auto-darken it for dark mode.
  const bgLuminance = getLuminance(bg)
  const darkBg = bgLuminance < 0.1 ? bg : shadeHex(bg, -120)
  return buildVars(darkBg, accent)
}

export function buildCssBlock(theme: ZuhaitzaTheme): string {
  const { background, accent, mode } = theme
  const lightVars = buildVars(background, accent)
  const darkVars = buildDarkVars(background, accent)

  if (mode === "light") {
    return `html {\n${lightVars}\n}`
  }

  if (mode === "dark") {
    return `html {\n${darkVars}\n}`
  }

  // auto
  const indentedDarkVars = darkVars
    .split("\n")
    .map((line) => `  ${line}`)
    .join("\n")
  return [
    `html {\n${lightVars}\n}`,
    `@media (prefers-color-scheme: dark) {\n  html {\n${indentedDarkVars}\n  }\n}`,
  ].join("\n\n")
}
