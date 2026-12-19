import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import { listMembers, storageKind } from "@/lib/store"
import { AdminDashboard } from "@/components/admin/admin-dashboard"

export const dynamic = "force-dynamic"

export default async function AdminPage() {
  const session = await getSession()
  if (!session) redirect("/admin/login")
  let members: Awaited<ReturnType<typeof listMembers>> = []
  let storageError = ""
  try { members = await listMembers() } catch (e) { storageError = e instanceof Error ? e.message : "Storage error" }
  return <><a href={"/admin/platform"} className="block bg-primary px-6 py-3 text-center font-medium">Platform administration →</a><AdminDashboard session={session} initial={members} storage={storageKind()} storageError={storageError} /></>
}
