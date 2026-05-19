import { z } from "zod"

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Must be a 6-digit hex color")

export const profileSchema = z.object({
  name: z.string().min(1).max(100),
  bio: z.string().max(500).optional(),
  avatar: z.string().min(1).optional(),
})

export const themeSchema = z.object({
  background: hexColor.default("#ffffff"),
  accent: hexColor.default("#6366f1"),
  font: z.enum(["inter", "roboto", "poppins"]).default("inter"),
  mode: z.enum(["auto", "light", "dark"]).default("auto"),
})

export const linkSchema = z.object({
  title: z.string().min(1).max(80),
  url: z.string().url().refine(
    (u) => /^https?:\/\//i.test(u) || u.startsWith("mailto:"),
    "URL must use http, https, or mailto scheme"
  ),
  icon: z.string().optional(),
})

export const zuhaitzaConfigSchema = z.object({
  profile: profileSchema,
  theme: themeSchema.optional().transform((t) => themeSchema.parse(t ?? {})),
  links: z.array(linkSchema).default([]),
})

export type ZuhaitzaConfig = z.infer<typeof zuhaitzaConfigSchema>
export type ZuhaitzaLink = z.infer<typeof linkSchema>
export type ZuhaitzaTheme = z.infer<typeof themeSchema>
