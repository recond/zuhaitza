import { LinkCard } from "./link-card"
import type { ZuhaitzaLink } from "@/types/config"

interface LinksListProps {
  links: ZuhaitzaLink[]
  accent: string
}

export function LinksList({ links, accent }: LinksListProps) {
  if (links.length === 0) return (
    <p className="text-center text-sm opacity-50 mt-4">No links configured yet.</p>
  )

  return (
    <ul role="list" className="flex flex-col gap-3 w-full">
      {links.map((link, index) => (
        <li key={`${link.url}-${index}`}>
          <LinkCard link={link} accent={accent} />
        </li>
      ))}
    </ul>
  )
}
