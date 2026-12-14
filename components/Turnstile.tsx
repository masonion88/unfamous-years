"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef } from "react";

type TurnstileApi = {
  render: (
    el: HTMLElement,
    opts: { sitekey: string; theme?: string; appearance?: string; size?: string },
  ) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

/**
 * Cloudflare Turnstile, rendered explicitly so it survives client-side
 * navigation. Inside a <form> it adds a hidden `cf-turnstile-response` input.
 * Bump `resetKey` after each submit: a token can only be used once.
 */
export function Turnstile({ siteKey, resetKey }: { siteKey: string; resetKey: number }) {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);

  const render = useCallback(() => {
    if (!container.current || !window.turnstile || widgetId.current) return;
    // The check runs as soon as it renders. "interaction-only" keeps the box
    // hidden unless Cloudflare actually needs the visitor to click.
    widgetId.current = window.turnstile.render(container.current, {
      sitekey: siteKey,
      theme: "light", // The site is always light (DESIGN.md: no dark mode as the default).
      appearance: "interaction-only",
      size: "flexible",
    });
  }, [siteKey]);

  useEffect(() => {
    render();
    return () => {
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [render]);

  useEffect(() => {
    if (resetKey > 0 && widgetId.current) window.turnstile?.reset(widgetId.current);
  }, [resetKey]);

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={render}
      />
      <div ref={container} />
    </>
  );
}
