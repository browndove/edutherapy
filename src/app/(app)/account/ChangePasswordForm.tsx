"use client";

import { useActionState, useEffect, useState, type ChangeEvent } from "react";
import { changePassword } from "@/actions/account";
import { MIN_PASSWORD, type PasswordState } from "@/lib/passwords";
import { AlertIcon, CheckIcon } from "@/components/chat/Icons";
import { PasswordInput } from "@/components/PasswordInput";

type Values = { current: string; next: string; confirm: string };
const EMPTY: Values = { current: "", next: "", confirm: "" };

export function ChangePasswordForm({ temporary }: { temporary: boolean }) {
  const [state, action, pending] = useActionState<PasswordState, FormData>(changePassword, { errors: {} });
  const [v, setV] = useState<Values>(EMPTY);
  const e = state.errors;

  useEffect(() => {
    if (state.ok) setV(EMPTY);
  }, [state]);

  const set = (k: keyof Values) => (ev: ChangeEvent<HTMLInputElement>) => setV((p) => ({ ...p, [k]: ev.target.value }));
  const strength = v.next.length === 0 ? "" : v.next.length < MIN_PASSWORD ? "Too short" : v.next.length < 12 ? "OK" : "Strong";

  const input = (k: keyof Values, label: string, autoComplete: string, hint?: string) => (
    <div className={`field${e[k] ? " has-error" : ""}`}>
      <div className="field-head">
        <label htmlFor={`pw-${k}`}>{label}</label>
        {k === "next" && strength && <span className={`counter${strength === "Too short" ? " over" : ""}`}>{strength}</span>}
      </div>
      <PasswordInput id={`pw-${k}`} name={k} value={v[k]} onChange={set(k)} autoComplete={autoComplete} invalid={Boolean(e[k])} />
      {e[k] ? <p className="field-error"><AlertIcon size={14} /> {e[k]}</p> : hint ? <p className="field-hint">{hint}</p> : null}
    </div>
  );

  return (
    <form action={action} className="tile span-7 form-premium" noValidate>
      <h2 className="tile-title">Change password</h2>
      {state.ok && (
        <p className="form-ok" role="status"><CheckIcon size={16} /> Password changed. You&apos;re still signed in here; other devices have been signed out.</p>
      )}
      {temporary && !state.ok && (
        <p className="notice-inline"><AlertIcon size={15} /> You&apos;re using a temporary password from the Counselling Unit. Choose your own to keep your account private.</p>
      )}
      {input("current", temporary ? "Temporary password" : "Current password", "current-password")}
      {input("next", "New password", "new-password", `At least ${MIN_PASSWORD} characters. A short phrase is easy to remember and hard to guess.`)}
      {input("confirm", "Type the new password again", "new-password")}
      <button type="submit" className="btn btn-block btn-lg" disabled={pending} aria-busy={pending}>{pending ? "Saving..." : "Change password"}</button>
    </form>
  );
}
