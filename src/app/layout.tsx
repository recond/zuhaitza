import type { Metadata } from "next"
import "./globals.css"
import { getConfig } from "@/lib/config"
import { buildCssBlock } from "@/lib/theme"
import { FONTS } from "@/lib/fonts"

export async function generateMetadata(): Promise<Metadata> {
  const config = getConfig()
  return {
    title: config.profile.name,
    description: config.profile.bio ?? `${config.profile.name}'s links`,
  }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const config = getConfig()
  const cssBlock = buildCssBlock(config.theme)
  const font = FONTS[config.theme.font]
  const colorScheme =
    config.theme.mode === "auto" ? "light dark" : config.theme.mode

  return (
    <html lang="en" style={{ colorScheme }}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: cssBlock }} />
      </head>
      <body className={`${font.variable} min-h-screen`}>{children}</body>
    </html>
  )
}
