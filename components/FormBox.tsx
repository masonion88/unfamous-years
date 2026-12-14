"use client";

import { useEffect, useRef } from "react";

/**
 * The submit form's box (DESIGN.md, Components > Submit page): 3px border,
 * 10px ink shadow, 28px padding, no rotation. The form and the RECEIVED panel
 * replace each other inside it; they never show together.
 */
export function FormBox({ children }: { children: React.ReactNode }) {
  return <div className="form-box">{children}</div>;
}

/** Shown in the form box after a scrap is sent. */
export function ReceivedPanel({ onAgain }: { onAgain: () => void }) {
  // The submit button is gone, so move focus here rather than lose it.
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => panel.current?.focus(), []);

  return (
    <div className="received" role="status" tabIndex={-1} ref={panel}>
      <p className="received-stamp" aria-hidden="true">
        Received
      </p>
      <p className="received-text">
        <span className="visually-hidden">Received. </span>
        Your scrap is in the box. A real person reads it before it goes on the pile.
      </p>
      <button type="button" className="button-secondary" onClick={onAgain}>
        Slip in another
      </button>
    </div>
  );
}
