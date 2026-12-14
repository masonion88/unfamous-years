"use client";

import { useState } from "react";
import { FormBox, ReceivedPanel } from "@/components/FormBox";
import { AGE_RANGES, TAGS, charCount } from "@/lib/stories";

const MAX = 280;

/** Radio chips that can be un-picked by tapping the chosen one again. */
function TagChips({ name, options }: { name: string; options: readonly string[] }) {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div className="tag-chips">
      {options.map((option) => (
        <label key={option} className="tag-chip">
          <input
            type="radio"
            name={name}
            value={option}
            checked={picked === option}
            onChange={() => setPicked(option)}
            onClick={() => {
              if (picked === option) setPicked(null);
            }}
          />
          <span>{option}</span>
        </label>
      ))}
    </div>
  );
}

function Counter({ value }: { value: string }) {
  const n = charCount(value);
  return (
    <p className={`counter${n > MAX ? " counter-over" : ""}`} aria-live="polite">
      {n}/{MAX}
    </p>
  );
}

/**
 * The submit form box for /design-preview only. It looks like the real form
 * but never sends anything: "Slip it in." just swaps in the RECEIVED panel.
 */
export function DemoSubmitForm() {
  const [sent, setSent] = useState(false);
  const [whatTried, setWhatTried] = useState("");
  const [whatHappened, setWhatHappened] = useState("");

  if (sent) {
    return (
      <FormBox>
        <ReceivedPanel
          onAgain={() => {
            setWhatTried("");
            setWhatHappened("");
            setSent(false);
          }}
        />
      </FormBox>
    );
  }

  const tooLong = charCount(whatTried) > MAX || charCount(whatHappened) > MAX;

  return (
    <FormBox>
      <form
        className="form-fields"
        onSubmit={(e) => {
          e.preventDefault();
          setSent(true);
        }}
      >
        <div className="form-field">
          <label htmlFor="demo-what-tried" className="field-label">
            What did you try?
          </label>
          <p className="field-hint" id="demo-what-tried-hint">
            Tiny is fine. One sentence is plenty.
          </p>
          <textarea
            id="demo-what-tried"
            className="input"
            aria-describedby="demo-what-tried-hint"
            required
            rows={3}
            placeholder="Went to one pottery class and never went back."
            value={whatTried}
            onChange={(e) => setWhatTried(e.target.value)}
          />
          <Counter value={whatTried} />
        </div>

        <div className="form-field">
          <label htmlFor="demo-what-happened" className="field-label">
            What happened? <span className="field-optional">(optional)</span>
          </label>
          <textarea
            id="demo-what-happened"
            className="input"
            rows={2}
            placeholder="Nothing happened is a valid answer."
            value={whatHappened}
            onChange={(e) => setWhatHappened(e.target.value)}
          />
          <Counter value={whatHappened} />
        </div>

        <fieldset className="form-field">
          <legend className="field-label">
            Tag <span className="field-optional">(optional)</span>
          </legend>
          <TagChips name="demo-tag" options={TAGS} />
        </fieldset>

        <fieldset className="form-field">
          <legend className="field-label">
            Age range <span className="field-optional">(optional; 60+ goes in the long view)</span>
          </legend>
          <TagChips name="demo-age" options={AGE_RANGES} />
        </fieldset>

        <label className="consent">
          <input type="checkbox" defaultChecked />
          <span>I&apos;m answering this week&apos;s prompt</span>
        </label>

        <label className="consent">
          <input type="checkbox" required />
          <span>This will be public and anonymous. Don&apos;t name other people.</span>
        </label>

        <button type="submit" className="button-primary" disabled={tooLong}>
          Slip it in.
        </button>
      </form>
    </FormBox>
  );
}
