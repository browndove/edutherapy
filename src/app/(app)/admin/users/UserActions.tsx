"use client";

import { useActionState, useEffect, useState } from "react";
import { resetPassword, setUserActive } from "@/actions/admin";
import type { TempPasswordState } from "@/lib/passwords";
import { SubmitButton } from "@/components/SubmitButton";
import { AlertIcon, LockIcon } from "@/components/chat/Icons";
import { Credentials } from "./Credentials";

type Mode = "idle" | "reset" | "deactivate";

/**
 * Account actions for one row. Resetting a password and deactivating both ask first,
 * because both sign the person out straight away.
 */
export function UserActions({
  id,
  name,
  role,
  isActive,
  upcoming,
}: {
  id: string;
  name: string;
  role: "STUDENT" | "COUNSELLOR" | "ADMIN";
  isActive: boolean;
  upcoming: number;
}) {
  const [mode, setMode] = useState<Mode>("idle");
  const [resetState, resetAction] = useActionState<TempPasswordState, FormData>(resetPassword, { errors: {} });
  const [shown, setShown] = useState<TempPasswordState["created"]>();
  const first = name.split(" ")[0];

  // Close any open panel once the account's status has changed.
  useEffect(() => setMode("idle"), [isActive]);

  useEffect(() => {
    if (resetState.created) {
      setShown(resetState.created);
      setMode("idle");
    }
  }, [resetState]);

  return (
    <>
      <div className="user-actions">
        {isActive && (
          <button type="button" className="btn btn-small btn-ghost" onClick={() => setMode(mode === "reset" ? "idle" : "reset")} aria-expanded={mode === "reset"}>
            <LockIcon size={14} /> Reset password
          </button>
        )}
        {isActive ? (
          <button type="button" className="btn btn-small btn-ghost danger-text" onClick={() => setMode(mode === "deactivate" ? "idle" : "deactivate")} aria-expanded={mode === "deactivate"}>
            Deactivate
          </button>
        ) : (
          <form action={setUserActive}>
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="isActive" value="true" />
            <SubmitButton className="btn btn-small btn-outline" pendingText="...">Activate</SubmitButton>
          </form>
        )}
      </div>

      {mode === "reset" && (
        <form action={resetAction} className="user-panel">
          <input type="hidden" name="id" value={id} />
          <p>
            <strong>Give {first} a new temporary password?</strong> Their current password stops working and they&apos;re signed out on every device.
          </p>
          {resetState.errors.form && <p className="field-error"><AlertIcon size={14} /> {resetState.errors.form}</p>}
          <div className="row">
            <SubmitButton className="btn btn-small" pendingText="Resetting...">Reset password</SubmitButton>
            <button type="button" className="btn btn-small btn-ghost" onClick={() => setMode("idle")} autoFocus>Cancel</button>
          </div>
        </form>
      )}

      {mode === "deactivate" && (
        <form action={setUserActive} className="user-panel user-panel-danger">
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="isActive" value="false" />
          <p>
            <strong>Deactivate {name}?</strong> They&apos;re signed out straight away and can&apos;t log in until you activate the account again. Nothing is deleted.
          </p>
          {role === "COUNSELLOR" && upcoming > 0 && (
            <label className="check">
              <input type="checkbox" name="cancelUpcoming" value="yes" defaultChecked />
              <span>
                Also cancel their <strong>{upcoming} upcoming session{upcoming === 1 ? "" : "s"}</strong>. Students will see them as cancelled and can book someone else.
              </span>
            </label>
          )}
          <div className="row">
            <SubmitButton className="btn btn-small btn-danger-solid" pendingText="Deactivating...">Deactivate</SubmitButton>
            <button type="button" className="btn btn-small btn-ghost" onClick={() => setMode("idle")} autoFocus>Cancel</button>
          </div>
        </form>
      )}

      {shown && (
        <div className="user-panel">
          <Credentials {...shown} onDone={() => setShown(undefined)} />
        </div>
      )}
    </>
  );
}
