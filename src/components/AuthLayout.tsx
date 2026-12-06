import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { AuthShowcase } from "@/components/AuthShowcase";

/** Auth screen: one card with a dark feature panel on the left and the form on the right. */
export function AuthLayout({
  title,
  text,
  switchHref,
  switchLabel,
  children,
  wide = false,
}: {
  title: string;
  text: string;
  switchHref: string;
  switchLabel: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <main id="main" tabIndex={-1} className="auth-page">
        <div className={`auth-shell${wide ? " is-wide" : ""}`}>
          <AuthShowcase />
          <section className="auth-panel">
            <header className="auth-top">
              <Link href="/" aria-label="EduTherapy home"><Logo size={32} /></Link>
              <Link href={switchHref} className="auth-switch">{switchLabel}</Link>
            </header>
            <div className="auth-body">
              <div className="auth-intro">
                <h1>{title}</h1>
                <p>{text}</p>
              </div>
              {children}
            </div>
            <footer className="auth-foot">
              <span>© {new Date().getFullYear()} ATU Counselling</span>
              <Link href="/screening">Try a self-check</Link>
            </footer>
          </section>
        </div>
      </main>
    </>
  );
}
