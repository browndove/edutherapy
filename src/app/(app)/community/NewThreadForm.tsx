"use client";

import { useActionState } from "react";
import { createThread } from "@/actions/community";
import { SubmitButton } from "@/components/SubmitButton";

export function NewThreadForm({ topics, defaultTopic }: { topics: string[]; defaultTopic?: string }) {
  const [state, action] = useActionState(createThread, undefined);
  return (
    <form action={action}>
      <div className="field">
        <label htmlFor="topic">Topic</label>
        <select id="topic" name="topic" defaultValue={defaultTopic ?? topics[0]} required>
          {topics.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="title">Title</label>
        <input id="title" name="title" type="text" maxLength={120} required />
      </div>
      <div className="field">
        <label htmlFor="body">What&apos;s on your mind?</label>
        <textarea id="body" name="body" maxLength={3000} required />
      </div>
      {state?.error && <p className="form-error">{state.error}</p>}
      <SubmitButton pendingText="Posting...">Post anonymously</SubmitButton>
    </form>
  );
}
