"use client";

import { useId, useState } from "react";

/**
 * A clipping's story, cut to its first 3 lines, then a real "Read the rest"
 * button that opens it in place. `later` (the payoff) shows above the button
 * once it's open; `children` (sources and the stamp) below it, so the next
 * Tab after opening reaches them. Screen readers get the whole story either
 * way: the cut is visual only.
 */
export function ReadTheRest({
  name,
  story,
  later,
  children,
}: {
  /** Who the clipping is about, for the button's accessible name. */
  name: string;
  story: React.ReactNode;
  later?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <>
      <div id={`${id}-story`} className="clipping-text">
        <p className={open ? "strip-story clipping-story" : "strip-story clipping-story clipping-story-cut"}>
          {story}
        </p>
        {open && later}
      </div>
      <button
        type="button"
        className="clipping-toggle"
        aria-expanded={open}
        aria-controls={`${id}-story ${id}-more`}
        onClick={() => setOpen((was) => !was)}
      >
        {open ? "Show less" : "Read the rest"}
        <span className="visually-hidden"> of {name}&apos;s clipping</span>
      </button>
      <div id={`${id}-more`} className="clipping-more">
        {open && children}
      </div>
    </>
  );
}
