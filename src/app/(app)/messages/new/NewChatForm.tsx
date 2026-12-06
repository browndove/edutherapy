"use client";

import { useActionState, useRef, useEffect } from "react";
import { sendChatRequest } from "@/actions/peer";
import { SubmitButton } from "@/components/SubmitButton";
import { AlertIcon, CheckIcon, IdCardIcon, SendIcon } from "@/components/chat/Icons";

export function NewChatForm() {
  const [state, action] = useActionState(sendChatRequest, undefined);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="newchat-form">
      <div className="field">
        <label htmlFor="identifier">Their university email or student ID</label>
        <div className="input-icon">
          <IdCardIcon />
          <input id="identifier" name="identifier" type="text" required autoComplete="off" placeholder="e.g. kojo@st.atu.edu.gh or 01221077D" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="note">A short note <span className="label-optional">optional</span></label>
        <textarea id="note" name="note" maxLength={200} rows={2} placeholder="Hi, it's Ama from Level 300 Accounting" />
        <p className="field-hint">Helps them recognise you. Up to 200 characters.</p>
      </div>
      {state?.error && <p className="form-error" role="alert"><AlertIcon /> {state.error}</p>}
      {state?.ok && <p className="form-ok" role="status"><CheckIcon size={15} /> {state.ok}</p>}
      <SubmitButton className="btn" pendingText="Sending...">
        <SendIcon size={16} /> Send chat request
      </SubmitButton>
    </form>
  );
}
