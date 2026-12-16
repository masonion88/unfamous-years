"use client";

import { useActionState, useEffect, useState, startTransition } from "react";
import { FormBox, ReceivedPanel } from "@/components/FormBox";
import { SubmitFields, isTooLong } from "@/components/SubmitFields";
import { Turnstile } from "@/components/Turnstile";
import { submitStory, type SubmitState } from "./actions";

type Props = { siteKey: string; hasPrompt: boolean; answeringPrompt: boolean };

function SubmitForm({ siteKey, hasPrompt, answeringPrompt, again, onAgain }: Props & { again: boolean; onAgain: () => void }) {
  const [state, formAction, pending] = useActionState<SubmitState, FormData>(submitStory, {
    status: "idle",
  });
  const [whatTried, setWhatTried] = useState("");
  const [whatHappened, setWhatHappened] = useState("");
  const [attempts, setAttempts] = useState(0);

  // Turnstile tokens are single use, so get a fresh one after every attempt.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (state.status !== "idle") setAttempts((n) => n + 1);
  }, [state]);

  if (state.status === "ok") return <ReceivedPanel onAgain={onAgain} />;

  return (
    <form
      className="form-fields"
      onSubmit={(e) => {
        // Submit manually so React doesn't clear the fields if there's an error.
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => formAction(data));
      }}
    >
      <SubmitFields
        whatTried={whatTried}
        onWhatTried={setWhatTried}
        whatHappened={whatHappened}
        onWhatHappened={setWhatHappened}
        hasPrompt={hasPrompt}
        answeringPrompt={answeringPrompt}
        autoFocus={again}
      />

      {state.status === "error" && (
        <p className="notice notice-error" role="alert">
          {state.message}
        </p>
      )}

      {/* Turnstile is usually invisible; it only takes space when it needs a click. */}
      <Turnstile siteKey={siteKey} resetKey={attempts} />
      <button type="submit" className="button-primary" disabled={pending || isTooLong(whatTried, whatHappened)}>
        {pending ? "Sending…" : "Add it to the pile."}
      </button>
    </form>
  );
}

/**
 * The submit form box. After a scrap goes in, the RECEIVED panel takes the
 * form's place; "Slip in another" brings back a fresh, empty form.
 */
export function SubmitBox(props: Props) {
  const [round, setRound] = useState(0);
  return (
    <FormBox>
      <SubmitForm key={round} {...props} again={round > 0} onAgain={() => setRound((r) => r + 1)} />
    </FormBox>
  );
}
