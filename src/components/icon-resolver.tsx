import {
  Globe,
  Mail,
  Link,
  AtSign,
  Code,
  Rss,
  Video,
  Radio,
  ExternalLink,
  type LucideIcon,
} from "lucide-react"

// lucide-react 1.16.x does not include social-brand icons (Github, Twitter, etc.)
// We use semantic alternatives that best represent each service.
const ICON_MAP: Record<string, LucideIcon> = {
  github: Code,        // code/developer platform
  twitter: AtSign,     // @-mention culture
  x: AtSign,          // alias for twitter/X
  linkedin: Globe,     // professional network
  instagram: Globe,    // social network
  youtube: Video,      // video platform
  twitch: Radio,       // live-streaming
  globe: Globe,
  website: Globe,      // alias
  mail: Mail,
  email: Mail,         // alias
  rss: Rss,
  link: Link,          // fallback
  external: ExternalLink,
}

interface IconResolverProps {
  name?: string
  size?: number
  className?: string
  style?: React.CSSProperties
}

export function IconResolver({ name, size = 18, className, style }: IconResolverProps) {
  const Icon: LucideIcon = ICON_MAP[(name ?? "link").toLowerCase()] ?? Link
  return <Icon size={size} className={className} style={style} aria-hidden="true" />
}
