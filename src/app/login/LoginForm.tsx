"use client";

import { useActionState, useRef, useState } from "react";
import { login } from "@/actions/auth";
import { SubmitButton } from "@/components/SubmitButton";
import { PasswordInput } from "@/components/PasswordInput";
import { AlertIcon, ArrowRightIcon, MailIcon } from "@/components/chat/Icons";

const SHOW_DEMO = process.env.NODE_ENV !== "production";
const DEMO_PASSWORD = "Password123!";
const DEMO_ACCOUNTS = [
  { label: "Student", email: "student@edutherapy.test" },
  { label: "Counsellor", email: "efua.counsellor@edutherapy.test" },
  { label: "Admin", email: "admin@edutherapy.test" },
];

export function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState(login, undefined);
  // Kept in state so a wrong password doesn't clear the email (React resets forms after each submit).
  const [email, setEmail] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  // Development only: one-click logins with the seeded demo accounts. Never shown in a production build.
  function demoLogin(demoEmail: string) {
    const form = formRef.current;
    if (!form) return;
    setEmail(demoEmail);
    (form.elements.namedItem("email") as HTMLInputElement).value = demoEmail;
    (form.elements.namedItem("password") as HTMLInputElement).value = DEMO_PASSWORD;
    form.requestSubmit();
  }

  return (
    <form ref={formRef} action={action} className="form-premium">
      <input type="hidden" name="next" value={next} />
      <div className="field">
        <label htmlFor="email">Email</label>
        <div className="input-icon">
          <MailIcon />
          <input id="email" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@st.atu.edu.gh" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <PasswordInput id="password" name="password" autoComplete="current-password" required placeholder="Your password" />
      </div>
      {state?.error && <p className="form-error" role="alert"><AlertIcon /> {state.error}</p>}
      <SubmitButton className="btn btn-block btn-lg" pendingText="Logging in...">Log in <ArrowRightIcon size={16} /></SubmitButton>
      <details className="auth-forgot">
        <summary>Forgot password?</summary>
        <p>Ask the Counselling Unit to reset it. They&apos;ll give you a temporary password, and you&apos;ll choose a new one when you log in.</p>
      </details>
      {SHOW_DEMO && (
        <div className="demo-logins">
          <span>Demo accounts (development only)</span>
          <div>
            {DEMO_ACCOUNTS.map((d) => (
              <button key={d.email} type="button" onClick={() => demoLogin(d.email)}>{d.label}</button>
            ))}
          </div>
        </div>
      )}
    </form>
  );
}
