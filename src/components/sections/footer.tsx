import Link from "next/link"
import { site } from "@/config/site"
export function Footer() {
  return (
    <footer className="simple-foot">
      <div>
        <span>{site.footer.copyright}</span>
        <nav aria-label="Footer">
          <Link href="/team">Team</Link>
          <Link href="/status">Status</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/resources">All links</Link>
        </nav>
      </div>
    </footer>
  )
}
