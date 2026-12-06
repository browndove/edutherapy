"use client";

import { useActionState, useState, type ChangeEvent } from "react";
import { signup } from "@/actions/auth";
import { SubmitButton } from "@/components/SubmitButton";
import { PasswordInput } from "@/components/PasswordInput";
import { AlertIcon, ArrowRightIcon, IdCardIcon, MailIcon, UserIcon } from "@/components/chat/Icons";

type Values = { fullName: string; email: string; studentNumber: string };

export function SignupForm() {
  const [state, action] = useActionState(signup, undefined);
  // Kept in state so an error doesn't clear what was typed (React resets forms after each submit).
  const [v, setV] = useState<Values>({ fullName: "", email: "", studentNumber: "" });
  const set = (k: keyof Values) => (e: ChangeEvent<HTMLInputElement>) => setV((p) => ({ ...p, [k]: e.target.value }));
  return (
    <form action={action} className="form-premium">
      <div className="field">
        <label htmlFor="fullName">Full name</label>
        <div className="input-icon">
          <UserIcon size={16} />
          <input id="fullName" name="fullName" type="text" autoComplete="name" required value={v.fullName} onChange={set("fullName")} placeholder="Your full name" />
        </div>
      </div>
      <div className="form-row-2">
        <div className="field">
          <label htmlFor="email">Email</label>
          <div className="input-icon">
            <MailIcon />
            <input id="email" name="email" type="email" autoComplete="email" required value={v.email} onChange={set("email")} placeholder="you@st.atu.edu.gh" />
          </div>
        </div>
        <div className="field">
          <label htmlFor="studentNumber">Student ID <span className="label-optional">needed to activate</span></label>
          <div className="input-icon">
            <IdCardIcon />
            <input id="studentNumber" name="studentNumber" type="text" value={v.studentNumber} onChange={set("studentNumber")} placeholder="e.g. 01221077D" />
          </div>
        </div>
      </div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <PasswordInput id="password" name="password" autoComplete="new-password" minLength={8} required describedBy="pw-hint" placeholder="Choose a password" />
        <p className="field-hint" id="pw-hint">At least 8 characters. A short phrase is easy to remember and hard to guess.</p>
      </div>
      <div className="field">
        <label className="check consent-box">
          <input type="checkbox" name="consent" required />
          <span className="small">
            I understand that my bookings and messages are seen only by me, my counsellor and (for bookings) the
            Counselling Unit administrator. Counsellors&apos; session notes are private to the counsellor. Community
            posts show a pseudonym, but moderators can act on posts that break the rules or suggest someone is at risk.
          </span>
        </label>
      </div>
      {state?.error && <p className="form-error" role="alert"><AlertIcon /> {state.error}</p>}
      <SubmitButton className="btn btn-block btn-lg" pendingText="Creating account...">Create account <ArrowRightIcon size={16} /></SubmitButton>
    </form>
  );
}
