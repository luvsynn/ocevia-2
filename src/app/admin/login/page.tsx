import { redirect } from "next/navigation"
import { LockKeyhole } from "lucide-react"
import { loginCopy } from "@/config/team"
import { AuthCard, TermsLine } from "@/components/auth-card"
import { DiscordIcon } from "@/components/brand-icons"
import { getSession } from "@/lib/auth"

const errors: Record<string, string> = {
  config: "Admin sign-in isn't set up yet. Add the Discord keys in Vercel (see the setup guide).",
  state: "That sign-in link expired. Please try again.",
  cancelled: "Sign-in was cancelled.",
  discord: "Discord didn't answer. Please try again in a moment.",
  denied: "This account has not been granted Ocevia administrator access.",
}

export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await getSession()) redirect("/admin")
  return (
    <AuthCard
      badge={<><LockKeyhole aria-hidden className="size-3" />Staff only</>}
      title={<>Welcome to the <span className="text-brand">admin desk</span></>}
      subtitle={loginCopy.subtitle}
      button={{ label: loginCopy.button, href: "/api/auth/discord/login", icon: <DiscordIcon className="size-[18px]" /> }}
      note={loginCopy.note} error={errors[(await searchParams).error ?? ""]} foot={<TermsLine />} />
  )
}
