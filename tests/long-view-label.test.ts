// The long view label: "THE LONG VIEW / RUTH, AGE 80+ / THE 1970s" when a first
// name or decade is saved, and unchanged ("The long view / age 60+") when not.
import { describe, expect, it } from "vitest";
import { longViewLabel } from "@/lib/stories";

type Fields = { person?: string | null; period?: string | null; age_range?: string | null };

/** The label as StoryStrip joins it (" / "), with no-break spaces shown as "_". */
const label = ({ person = null, period = null, age_range = "80+" }: Fields) =>
  longViewLabel({ person, period, age_range }).join(" / ").replace(/ /g, "_");

describe("longViewLabel", () => {
  it("is unchanged when neither a first name nor a decade is saved", () => {
    expect(label({ age_range: "60+" })).toBe("The long view / age_60+");
    expect(label({ person: "  ", period: "", age_range: "60+" })).toBe("The long view / age_60+");
  });

  it("shows the first name and decade when both are saved", () => {
    expect(label({ person: "Ruth", period: "1970s" })).toBe("The long view / Ruth, age_80+ / the_1970s");
  });

  it("shows whichever one is saved", () => {
    expect(label({ person: "Ruth" })).toBe("The long view / Ruth, age_80+");
    expect(label({ period: "1970s" })).toBe("The long view / age_80+ / the_1970s");
  });

  it("trims what the admin typed", () => {
    expect(label({ person: " Ruth ", period: " 1970s " })).toBe("The long view / Ruth, age_80+ / the_1970s");
  });

  it("adds 'the' only to a bare decade, and never twice", () => {
    expect(label({ period: "the 1970s" })).toBe("The long view / age_80+ / the_1970s");
    expect(label({ period: "The 1970s" })).toBe("The long view / age_80+ / the_1970s");
    expect(label({ period: "'70s" })).toBe("The long view / age_80+ / the_'70s");
    expect(label({ period: "early 1970s" })).toBe("The long view / age_80+ / early 1970s");
    expect(label({ period: "1972" })).toBe("The long view / age_80+ / 1972");
  });

  it("keeps 'age 80+' and 'the 1970s' together, but lets a line break after the name's comma", () => {
    const [, who, when] = longViewLabel({ person: "Ruth", period: "1970s", age_range: "80+" });
    expect(who).toBe("Ruth, age 80+");
    expect(when).toBe("the 1970s");
  });

  it("leaves out the age when there's no band", () => {
    expect(label({ person: "Ruth", age_range: null })).toBe("The long view / Ruth");
    expect(label({ age_range: null })).toBe("The long view");
  });
});
