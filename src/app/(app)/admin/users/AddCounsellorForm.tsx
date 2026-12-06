"use client";

import { useActionState, useEffect, useState, type ChangeEvent, type ReactElement } from "react";
import { createCounsellor } from "@/actions/admin";
import { generateTempPassword, type TempPasswordState } from "@/lib/passwords";
import { AlertIcon, AwardIcon, BriefcaseIcon, KeyIcon, MailIcon, SparkleIcon, UserIcon, UserPlusIcon } from "@/components/chat/Icons";
import { Credentials } from "./Credentials";

type Values = { fullName: string; email: string; password: string; specialization: string; yearsExperience: string };
const EMPTY: Values = { fullName: "", email: "", password: "", specialization: "", yearsExperience: "0" };

export function AddCounsellorForm() {
  const [state, action, pending] = useActionState<TempPasswordState, FormData>(createCounsellor, { errors: {} });
  const [v, setV] = useState<Values>(EMPTY);
  const [shown, setShown] = useState<TempPasswordState["created"]>();
  const e = state.errors;

  // A successful create clears the form and shows the login details once.
  useEffect(() => {
    if (state.created) {
      setShown(state.created);
      setV(EMPTY);
    }
  }, [state]);

  const set = (k: keyof Values) => (ev: ChangeEvent<HTMLInputElement>) => setV((p) => ({ ...p, [k]: ev.target.value }));
  const field = (k: keyof Values, label: string, input: ReactElement, hint?: string) => (
    <div className={`field${e[k] ? " has-error" : ""}`}>
      <label htmlFor={`c-${k}`}>{label}</label>
      {input}
      {e[k] ? <p className="field-error" id={`c-${k}-error`}><AlertIcon size={14} /> {e[k]}</p> : hint ? <p className="field-hint">{hint}</p> : null}
    </div>
  );

  return (
    <form action={action} className="tile add-counsellor form-premium" noValidate>
      <h2 className="tile-title"><span className="icon-circle"><UserPlusIcon size={18} /></span> Add a counsellor</h2>
      <p className="small muted form-intro">They get a temporary password now and choose their own when they first log in.</p>
      {shown && <Credentials {...shown} onDone={() => setShown(undefined)} />}
      {e.form && <p className="form-error"><AlertIcon /> {e.form}</p>}
      {field("fullName", "Full name", <div className="input-icon"><UserIcon size={16} /><input id="c-fullName" name="fullName" type="text" value={v.fullName} onChange={set("fullName")} autoComplete="off" aria-invalid={Boolean(e.fullName)} /></div>)}
      {field("email", "Email", <div className="input-icon"><MailIcon /><input id="c-email" name="email" type="email" value={v.email} onChange={set("email")} autoComplete="off" aria-invalid={Boolean(e.email)} /></div>)}
      <div className={`field${e.password ? " has-error" : ""}`}>
        <div className="field-head">
          <label htmlFor="c-password">Temporary password</label>
          <button type="button" className="link-btn" style={{ marginTop: 0 }} onClick={() => setV((p) => ({ ...p, password: generateTempPassword() }))}>
            <SparkleIcon size={13} /> Generate
          </button>
        </div>
        <div className="input-icon"><KeyIcon /><input id="c-password" name="password" type="text" className="mono-input" value={v.password} onChange={set("password")} autoComplete="new-password" aria-invalid={Boolean(e.password)} /></div>
        {e.password ? <p className="field-error"><AlertIcon size={14} /> {e.password}</p> : <p className="field-hint">They&apos;ll choose their own password after the first login.</p>}
      </div>
      <div className="grid-2-tight">
        {field("specialization", "Areas of focus", <div className="input-icon"><AwardIcon /><input id="c-specialization" name="specialization" type="text" value={v.specialization} onChange={set("specialization")} placeholder="e.g. Stress, grief" /></div>)}
        {field("yearsExperience", "Years of experience", <div className="input-icon"><BriefcaseIcon /><input id="c-yearsExperience" name="yearsExperience" type="number" min={0} max={60} value={v.yearsExperience} onChange={set("yearsExperience")} aria-invalid={Boolean(e.yearsExperience)} /></div>)}
      </div>
      <p className="muted small" style={{ margin: 0 }}>New counsellors start with Monday to Friday, 09:00 to 17:00. They can change this.</p>
      <button type="submit" className="btn btn-block btn-lg" disabled={pending} aria-busy={pending}>{pending ? "Creating..." : "Create counsellor"}</button>
    </form>
  );
}
