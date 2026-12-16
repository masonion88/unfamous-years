"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import type { ActionState } from "@/app/admin/actions";

/**
 * Admin only: "Delete permanently", in two steps on the page, with no browser
 * dialog. The first press only asks ("Really delete No. 0012? This can't be
 * undone.") and offers Delete and Cancel; only Delete sends the form. Focus
 * goes to Cancel, so a stray Enter doesn't delete. The server action checks
 * for the admin again, whatever this shows.
 */
export function DeleteStoryButton({
  id,
  name,
  action,
}: {
  id: string;
  /** From storyName(): `No. 0012`, or the first few words in quotes. */
  name: string;
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
}) {
  const [asking, setAsking] = useState(false);
  const [state, formAction, pending] = useActionState(action, {});
  const questionId = useId();
  const openRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  // Only move focus after a press, never on the first render.
  const pressed = useRef(false);

  useEffect(() => {
    if (pressed.current) (asking ? cancelRef : openRef).current?.focus();
  }, [asking]);

  // On the admin page the card disappears once the page refreshes; this shows
  // only if it doesn't (and in the design preview).
  if (state.ok) {
    return (
      <p className="admin-delete notice" role="status">
        {state.ok}
      </p>
    );
  }

  if (!asking) {
    return (
      <div className="admin-delete">
        <button
          ref={openRef}
          type="button"
          className="button-danger"
          onClick={() => {
            pressed.current = true;
            setAsking(true);
          }}
        >
          Delete permanently
        </button>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="admin-delete"
      role="group"
      aria-labelledby={questionId}
      aria-busy={pending}
    >
      <input type="hidden" name="id" value={id} />
      <p id={questionId} className="admin-delete-question">
        Really delete {name}? This can&apos;t be undone.
      </p>
      <div className="admin-actions">
        <button
          type="submit"
          className="button-danger"
          // aria-disabled, not disabled, so focus stays put while it sends.
          aria-disabled={pending || undefined}
          onClick={(e) => {
            if (pending) e.preventDefault();
          }}
        >
          {pending ? "Deleting…" : "Delete"}
        </button>
        <button
          ref={cancelRef}
          type="button"
          className="button-secondary"
          onClick={() => {
            if (!pending) setAsking(false);
          }}
        >
          Cancel
        </button>
      </div>
      {state.error && (
        <p className="notice notice-error" role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}
