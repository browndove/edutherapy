"use client";

import { useState } from "react";
import { updateSessionNote } from "@/actions/counsellor";
import { SubmitButton } from "@/components/SubmitButton";
import { PencilIcon } from "@/components/chat/Icons";

/** One private session note. The counsellor can correct it; corrections are marked "edited". */
export function NoteItem({ id, content, when, edited }: { id: string; content: string; when: string; edited?: string }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(content);

  if (editing) {
    return (
      <form
        action={async (fd) => {
          await updateSessionNote(fd);
          setEditing(false);
        }}
        className="note-edit"
      >
        <input type="hidden" name="id" value={id} />
        <label htmlFor={`note-${id}`} className="sr-only">Edit note</label>
        <textarea id={`note-${id}`} name="content" value={text} onChange={(e) => setText(e.target.value)} maxLength={5000} autoFocus />
        <div className="row">
          <SubmitButton className="btn btn-small" pendingText="Saving...">Save note</SubmitButton>
          <button type="button" className="btn btn-small btn-ghost" onClick={() => { setText(content); setEditing(false); }}>Cancel</button>
        </div>
      </form>
    );
  }

  return (
    <>
      <div className="when">
        {when}
        {edited && <span className="note-edited" title={`Edited ${edited}`}> · edited {edited}</span>}
        <button type="button" className="note-edit-btn" onClick={() => setEditing(true)} aria-label="Edit this note">
          <PencilIcon size={13} /> Edit
        </button>
      </div>
      <div className="note-body">{content}</div>
    </>
  );
}
