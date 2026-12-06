"use client";

import { useState } from "react";
import { CheckIcon, ClipboardIcon, LockIcon } from "@/components/chat/Icons";

/** Login details shown to the admin once, with a copy button. They aren't stored anywhere in plain text. */
export function Credentials({ name, email, password, onDone }: { name: string; email: string; password: string; onDone?: () => void }) {
  const [copied, setCopied] = useState(false);
  const text = `EduTherapy login for ${name}\nEmail: ${email}\nTemporary password: ${password}\nYou'll be asked to choose your own password after logging in.`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="credentials" role="status">
      <p className="credentials-title"><LockIcon size={15} /> Share these details with {name.split(" ")[0]} privately</p>
      <dl>
        <div><dt>Email</dt><dd>{email}</dd></div>
        <div><dt>Temporary password</dt><dd className="mono pw">{password}</dd></div>
      </dl>
      <p className="small muted" style={{ margin: 0 }}>This is the only time the password is shown. They&apos;ll be asked to choose their own after logging in.</p>
      <div className="row">
        <button type="button" className="btn btn-small" onClick={copy}>
          {copied ? <><CheckIcon size={15} /> Copied</> : <><ClipboardIcon size={15} /> Copy details</>}
        </button>
        {onDone && <button type="button" className="btn btn-small btn-ghost" onClick={onDone}>Done</button>}
      </div>
    </div>
  );
}
