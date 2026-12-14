"use client";

import { useEffect, useState } from "react";

const storageKey = (id: string) => `tried-too:${id}`;

function readTapped(id: string): boolean {
  try {
    return localStorage.getItem(storageKey(id)) === "1";
  } catch {
    return false;
  }
}

export function TriedTooButton({ storyId, initialCount }: { storyId: string; initialCount: number }) {
  const [count, setCount] = useState(initialCount);
  const [tapped, setTapped] = useState(false);
  // Only a fresh tap animates; a button already tapped on an earlier visit doesn't.
  const [justTapped, setJustTapped] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    // localStorage only exists in the browser, so this has to wait for mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTapped(readTapped(storyId));
  }, [storyId]);

  async function tap() {
    if (tapped || busy) return;
    setBusy(true);
    setTapped(true);
    setJustTapped(true);
    setCount((c) => c + 1);
    try {
      localStorage.setItem(storageKey(storyId), "1");
    } catch {
      // Private mode etc. The server-side cap still applies.
    }
    try {
      const res = await fetch("/api/tried-too", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ storyId }),
      });
      if (!res.ok) throw new Error(`tried-too failed: ${res.status}`);
      const { count: serverCount } = (await res.json()) as { count: number };
      setCount(serverCount);
    } catch {
      // Didn't land, so let them tap again later.
      setTapped(false);
      setJustTapped(false);
      setCount((c) => c - 1);
      try {
        localStorage.removeItem(storageKey(storyId));
      } catch {}
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      className={`tried-too${justTapped ? " just-tapped" : ""}`}
      aria-pressed={tapped}
      onClick={tap}
      disabled={busy}
    >
      {/* Lands like a rubber stamp (see .just-tapped; off for reduced motion). */}
      {tapped && (
        <span className="tried-check" aria-hidden="true">
          ✓
        </span>
      )}
      <span>I tried something too</span>
      {/* A zero reads as "nobody cared", so the count only shows once it's real. */}
      {count > 0 && (
        <span className="count" aria-label={count === 1 ? "1 person" : `${count} people`}>
          {count}
        </span>
      )}
    </button>
  );
}
