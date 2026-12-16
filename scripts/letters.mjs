// The letters on the pile (stories.type 'letter', migration 0005), newest
// first. content/letters.md is the record, exactly as each writer sent their
// answer; tests/letters.test.ts checks every field here against it, character
// for character. Never edit an answer.
//
// Columns: person (the writer), description (one line about them), what_tried
// (the question), what_happened (their answer), sources (their website),
// permission_date (when they gave written permission; the strip shows only
// the month and year).

export const LETTERS = [
  {
    person: "Ryan North",
    description: "Cartoonist, Dinosaur Comics",
    sources: ["https://www.qwantz.com/"],
    permission_date: "2026-12-01",
    what_tried:
      "When you posted that first strip, did any part of you think it would still be going twenty-plus years later?",
    what_happened: `Haha, no, this was not expected. I thought I'd do it for a month then surely I'd run out of ideas for the pictures. Then after a month it was more work to make new pictures than to keep using the old ones, so I thought I'd keep them going for another month. At the end of that second month, I thought "okay, maybe I could make it to six months", and then at six I thought a year. Now I have no goals for it - I simply enjoy the process and believe there's enough potential stories in even these six panels to last indefinitely.`,
  },
  {
    person: "Ethan Zuckerman",
    description: "Helped build Tripod in the 1990s. Now a professor at UMass Amherst.",
    sources: ["https://www.ethanzuckerman.com/"],
    permission_date: "2026-12-01",
    what_tried: "What did a totally normal day at Tripod look like back then?",
    what_happened: `The line between college life and life at Tripod was very blurry - all our founders came from Williams College and we basically walked across the street to move from being students to founding a company. We built Tripod in a giant, largely open space on the top floor of a factory - below us, two shifts of workers were making extension cords for Carol Cable. Most days, I would walk to work from a student apartment, split my time between meetings, working in a quiet corner, and hanging out in our break room, where a ping pong game was always going on. In the evenings, many of us would go out for drinks together up the street at a bar that our cofounder ended up buying after our company was successful. It was like going to college with a total of 70 people, who were my social circle and dear friends as well as coworkers.`,
  },
  {
    person: "Daniel Gilbert",
    description:
      "Psychologist at Harvard. He wanted to be a writer, but the creative writing class was full, so he took psychology.",
    sources: ["https://www.danielgilbert.com/"],
    permission_date: "2026-12-01",
    what_tried: "Do you ever wonder what kind of writer you'd have been if that class had an open seat?",
    what_happened: `To answer your question, no, I have never wondered what would have happened if I'd become a fiction writer instead of a scientist (AKA a non-fiction writer). To be a great fiction writer you must be wise. To be a great non-fiction writer you must be smart. When I was young, I was smart enough to know that it would be a very long time before I was wise. So I made what was for me the right choice, and I spent my life finding shit out instead of making shit up.

I suspect people ask themselves "What would have happened if…" when their lives don't turn out as well as they wished. Mine turned out better than I could have imagined and better than I deserve, so questions like that just don't occur to me.`,
  },
];

/**
 * The row sent for a letter: approved now, a minute apart so the Letters
 * filter (newest first) lists them in LETTERS order (i is the letter's place
 * in LETTERS). The database fills in the rest: id, created_at,
 * tried_too_count 0, and no catalog number (only community stories get one).
 */
export function letterRow(letter, i, now) {
  return { type: "letter", status: "approved", approved_at: new Date(now - i * 60_000).toISOString(), ...letter };
}
