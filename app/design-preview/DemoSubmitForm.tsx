"use client";

import { useState } from "react";
import { FormBox, ReceivedPanel } from "@/components/FormBox";
import { SubmitFields, isTooLong } from "@/components/SubmitFields";

function DemoForm({ again, onSent }: { again: boolean; onSent: () => void }) {
  const [whatTried, setWhatTried] = useState("");
  const [whatHappened, setWhatHappened] = useState("");
  return (
    <form
      className="form-fields"
      onSubmit={(e) => {
        e.preventDefault();
        onSent();
      }}
    >
      <SubmitFields
        whatTried={whatTried}
        onWhatTried={setWhatTried}
        whatHappened={whatHappened}
        onWhatHappened={setWhatHappened}
        hasPrompt
        answeringPrompt
        autoFocus={again}
      />
      <button type="submit" className="button-primary" disabled={isTooLong(whatTried, whatHappened)}>
        Add it to the pile.
      </button>
    </form>
  );
}

/**
 * The submit form box for /design-preview only: the real fields, but "Add it
 * to the pile." never sends anything. It just swaps in the RECEIVED panel.
 */
export function DemoSubmitForm() {
  const [round, setRound] = useState(0);
  const [sent, setSent] = useState(false);
  return (
    <FormBox>
      {sent ? (
        <ReceivedPanel
          onAgain={() => {
            setSent(false);
            setRound((r) => r + 1);
          }}
        />
      ) : (
        <DemoForm key={round} again={round > 0} onSent={() => setSent(true)} />
      )}
    </FormBox>
  );
}
