"use client"

import { useState } from "react"
import Image from "next/image"
import type { ZuhaitzaConfig } from "@/types/config"
import { getContrastingFg } from "@/lib/theme"

interface ProfileHeaderProps {
  profile: ZuhaitzaConfig["profile"]
  accent: string
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("")
}

export function ProfileHeader({ profile, accent }: ProfileHeaderProps) {
  const { name, bio, avatar } = profile
  const [imgError, setImgError] = useState(false)

  const showFallback = !avatar || imgError

  return (
    <header className="flex flex-col items-center gap-3 text-center">
      {!showFallback ? (
        <div
          style={{ "--tw-ring-color": accent } as React.CSSProperties}
          className="ring-2 rounded-full"
        >
          <Image
            src={avatar!}
            alt={`${name}'s avatar`}
            width={96}
            height={96}
            onError={() => setImgError(true)}
            className="rounded-full object-cover w-24 h-24"
            priority
          />
        </div>
      ) : (
        <div
          role="img"
          aria-label={`${name}'s avatar`}
          className="w-24 h-24 rounded-full flex items-center justify-center text-2xl font-bold select-none"
          style={{ backgroundColor: accent, color: getContrastingFg(accent) }}
        >
          <span aria-hidden="true">{getInitials(name)}</span>
        </div>
      )}

      <div>
        <h1 className="text-2xl font-bold">
          {name}
        </h1>
        {bio && (
          <p className="mt-1 text-sm opacity-70 max-w-xs">
            {bio}
          </p>
        )}
      </div>
    </header>
  )
}
