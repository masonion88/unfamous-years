"use client";

import { PRESSED_IDS } from "./samples";

// Marks a few preview strips as already tapped, the same way a real earlier
// tap is remembered, so the pressed stamp button and the SAME HERE mark show
// without anything reaching the server. This runs when the module loads,
// before React hydrates the buttons and reads localStorage.
if (typeof window !== "undefined") {
  try {
    for (const id of PRESSED_IDS) localStorage.setItem(`tried-too:${id}`, "1");
  } catch {
    // Private mode: the strips just show unpressed.
  }
}

export function PressSamples() {
  return null;
}
