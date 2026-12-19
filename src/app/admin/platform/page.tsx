import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Platform } from "@/components/platform"
export default async function Page() {
  if (!(await getSession())) redirect("/admin/login")
  return <Platform />
}
