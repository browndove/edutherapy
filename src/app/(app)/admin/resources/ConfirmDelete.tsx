"use client";

import { useState } from "react";
import { deleteResource } from "@/actions/resources";
import { SubmitButton } from "@/components/SubmitButton";
import { TrashIcon } from "@/components/chat/Icons";

/**
 * Two-step delete: the first tap asks, the second deletes. No browser pop-up,
 * and a stray tap on a phone can't remove a guide by accident.
 */
export function ConfirmDelete({ id, title, saves, compact = false }: { id: string; title: string; saves: number; compact?: boolean }) {
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <button
        type="button"
        className={`btn btn-small btn-danger${compact ? " btn-icon" : ""}`}
        onClick={() => setAsking(true)}
        aria-label={compact ? `Delete ${title}` : undefined}
        title={compact ? "Delete" : undefined}
      >
        <TrashIcon size={15} />
        {!compact && " Delete resource"}
      </button>
    );
  }

  return (
    <form action={deleteResource} className="confirm-delete" role="group" aria-label={`Confirm deleting ${title}`}>
      <input type="hidden" name="id" value={id} />
      <span>
        Delete for good?
        {saves > 0 && <small> {saves} student{saves === 1 ? " has" : "s have"} saved it.</small>}
      </span>
      <SubmitButton className="btn btn-small btn-danger-solid" pendingText="Deleting...">Delete</SubmitButton>
      <button type="button" className="btn btn-small btn-ghost" onClick={() => setAsking(false)} autoFocus>
        Keep it
      </button>
    </form>
  );
}
