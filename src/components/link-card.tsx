import { IconResolver } from "@/components/icon-resolver"
import type { ZuhaitzaLink } from "@/types/config"

interface LinkCardProps {
  link: ZuhaitzaLink
  accent: string
}

export function LinkCard({ link, accent }: LinkCardProps) {
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 w-full px-5 py-3.5 rounded-xl border-2 font-medium text-base transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 hover:[background-color:var(--zh-card-accent)] hover:[color:var(--zh-card-fg-hover)]"
      style={{
        borderColor: accent,
        color: "var(--zh-fg)",
        "--zh-card-accent": "var(--zh-accent-hover)",
        "--zh-card-fg-hover": "#ffffff",
        "--tw-ring-color": accent,
        "--tw-ring-offset-color": "var(--zh-bg)",
      } as React.CSSProperties}
    >
      <IconResolver name={link.icon} size={18} className="shrink-0" style={{ color: accent }} />
      <span className="flex-1 text-center">{link.title}</span>
    </a>
  )
}
