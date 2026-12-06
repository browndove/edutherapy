"use client";

import { useState, type ChangeEvent } from "react";
import { EyeIcon, EyeOffIcon, LockIcon } from "@/components/chat/Icons";

/** Password field with a lock icon and a show/hide button. Works controlled or uncontrolled. */
export function PasswordInput({
  id,
  name,
  autoComplete,
  minLength,
  required,
  value,
  onChange,
  invalid,
  describedBy,
  placeholder,
}: {
  id: string;
  name: string;
  autoComplete: string;
  minLength?: number;
  required?: boolean;
  value?: string;
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  invalid?: boolean;
  describedBy?: string;
  placeholder?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="input-icon has-action">
      <LockIcon />
      <input
        id={id}
        name={name}
        type={show ? "text" : "password"}
        autoComplete={autoComplete}
        minLength={minLength}
        required={required}
        value={value}
        onChange={onChange}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        placeholder={placeholder}
      />
      <button type="button" className="input-action" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show}>
        {show ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
      </button>
    </div>
  );
}
