"use client";

import { useState } from "react";
import { AGE_RANGES, PAPER_LABELS, PAPERS, TAGS, charCount } from "@/lib/stories";

export const MAX_CHARS = 280;

export function isTooLong(...values: string[]): boolean {
  return values.some((v) => charCount(v) > MAX_CHARS);
}

function Counter({ value }: { value: string }) {
  const n = charCount(value);
  return (
    <p className={`counter${n > MAX_CHARS ? " counter-over" : ""}`} aria-live="polite">
      {n}/{MAX_CHARS}
    </p>
  );
}

/** Radio tag chips that can be un-picked by tapping the chosen one again. */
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

const PAPER_OPTIONS = [
  { value: "", label: "Plain" },
  ...PAPERS.map((paper) => ({ value: paper, label: PAPER_LABELS[paper] })),
];

/**
 * "Pick your paper": real radio inputs, each in a 44px label with a small
 * swatch of the paper. Plain (an empty value) is picked to start with.
 */
function PaperPicker() {
  return (
    <fieldset className="form-field" aria-describedby="paper_hint">
      <legend className="field-label">Pick your paper</legend>
      <p className="field-hint" id="paper_hint">
        Optional. A 60+ scrap goes in the long view, on plain paper.
      </p>
      <div className="paper-options">
        {PAPER_OPTIONS.map(({ value, label }) => (
          <label key={label} className="paper-option">
            <input type="radio" name="paper" value={value} defaultChecked={value === ""} />
            <span className={`paper-swatch paper-swatch-${value || "plain"}`} aria-hidden="true" />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * The fields inside the submit form box, top to bottom (DESIGN.md, Submit
 * page). The two text fields are controlled by the parent so it can check
 * their length before sending.
 */
export function SubmitFields({
  whatTried,
  onWhatTried,
  whatHappened,
  onWhatHappened,
  hasPrompt,
  answeringPrompt,
  autoFocus = false,
}: {
  whatTried: string;
  onWhatTried: (value: string) => void;
  whatHappened: string;
  onWhatHappened: (value: string) => void;
  hasPrompt: boolean;
  answeringPrompt: boolean;
  /** Focus the first field, e.g. after "Slip in another". */
  autoFocus?: boolean;
}) {
  return (
    <>
      <div className="form-field">
        <label htmlFor="what_tried" className="field-label">
          What did you try?
        </label>
        <p className="field-hint" id="what_tried_hint">
          Tiny is fine. One sentence is plenty.
        </p>
        <textarea
          id="what_tried"
          name="what_tried"
          className="input"
          aria-describedby="what_tried_hint"
          required
          rows={3}
          autoFocus={autoFocus}
          placeholder="Went to one pottery class and never went back."
          value={whatTried}
          onChange={(e) => onWhatTried(e.target.value)}
        />
        <Counter value={whatTried} />
      </div>

      <div className="form-field">
        <label htmlFor="what_happened" className="field-label">
          What happened? <span className="field-optional">(optional)</span>
        </label>
        <textarea
          id="what_happened"
          name="what_happened"
          className="input"
          rows={2}
          placeholder="Nothing happened is a valid answer."
          value={whatHappened}
          onChange={(e) => onWhatHappened(e.target.value)}
        />
        <Counter value={whatHappened} />
      </div>

      <fieldset className="form-field">
        <legend className="field-label">
          Tag <span className="field-optional">(optional)</span>
        </legend>
        <TagChips name="tag" options={TAGS} />
      </fieldset>

      <fieldset className="form-field">
        <legend className="field-label">
          Age range <span className="field-optional">(optional; 60+ goes in the long view)</span>
        </legend>
        <TagChips name="age_range" options={AGE_RANGES} />
      </fieldset>

      <PaperPicker />

      {hasPrompt && (
        <label className="consent">
          <input type="checkbox" name="answering_prompt" defaultChecked={answeringPrompt} />
          <span>I&apos;m answering this week&apos;s prompt</span>
        </label>
      )}

      <label className="consent">
        <input type="checkbox" name="consent" required />
        <span>
          <strong>This will be public and anonymous. Don&apos;t name other people.</strong>
        </span>
      </label>
    </>
  );
}
