import Link from "next/link";
import { getSession } from "@/lib/auth";
import { ArrowRightIcon } from "@/components/chat/Icons";
import { Logo } from "@/components/Logo";

export async function SiteHeader() {
  const session = await getSession();
  return (
    <header className="site-header">
      <Link href="/" className="brand" aria-label="EduTherapy home">
        <Logo size={40} />
      </Link>
      <nav className="site-nav">
        <Link href="/resources" className="nav-secondary">Resources</Link>
        <Link href="/screening" className="nav-secondary">Self-check</Link>
        {session ? (
          <Link href="/dashboard" className="btn btn-small">
            My dashboard <ArrowRightIcon size={16} />
          </Link>
        ) : (
          <>
            <Link href="/login">Log in</Link>
            <Link href="/signup" className="btn btn-small">
              Sign up <ArrowRightIcon size={16} />
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
