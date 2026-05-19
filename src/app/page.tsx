import { getConfig } from "@/lib/config"
import { ProfileHeader } from "@/components/profile-header"
import { LinksList } from "@/components/links-list"

export default function Page() {
  const config = getConfig()
  return (
    <main className="min-h-screen flex flex-col items-center py-10 sm:py-16 px-4">
      <div className="w-full max-w-md flex flex-col gap-4">
        <ProfileHeader profile={config.profile} accent={config.theme.accent} />
        <LinksList links={config.links} accent={config.theme.accent} />
      </div>
    </main>
  )
}
