// Inserts the seed batch of famous stories as approved, using the secret key
// in .env.local. Safe to re-run: a story is skipped if a famous story for the
// same person already exists (any status).
//
//   node scripts/seed-famous.mjs            insert
//   node scripts/seed-famous.mjs --dry-run  print what would be inserted
//
// `went_nowhere: true` marks the stories whose effort didn't end in success
// (migration 0003); the All view's fill-in clippings always include some.
//
// Every sentence below was checked against the listed sources on 2026-12-12.
// Claims from content/famous-stories.md that no listed source supported were cut or
// reworded (noted per story). Sources that could not be opened or that did not
// back any remaining claim were dropped, so each card links only to pages that
// support what it says.
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";

config({ path: ".env.local", quiet: true });

// Newest first: this is the order the Famous tab shows them in.
const STORIES = [
  {
    // Cut: "never had a breakthrough" (not on either page). Myth correction kept
    // in the museum's own words ("more than a couple").
    person: "Vincent van Gogh",
    period: "1880–1890",
    went_nowhere: true,
    tag: "creative",
    what_tried:
      "His first commission came from his uncle Cor, an art dealer who wanted to help him on his way: 19 cityscapes of The Hague. In his younger years he often traded work for food or painting supplies. He sold more than a couple of paintings in his lifetime, but only a handful.",
    what_happened: null,
    sources: [
      "https://www.vangoghmuseum.nl/en/art-and-stories/vincent-van-gogh-faq/how-many-paintings-did-vincent-sell-during-his-lifetime",
      "https://www.nga.gov/exhibitions/van-goghs-van-goghs",
    ],
  },
  {
    // All claims supported as written.
    person: "Stephen King",
    period: "1971–1973",
    tag: "creative",
    what_tried:
      "He lived with his wife and two small kids in a trailer and taught high school English. In summers he worked at an industrial laundry, and his wife worked second shift at Dunkin' Donuts. He wrote in a closet-sized laundry room on her typewriter and mailed short stories to men's magazines. He gave up on a draft of Carrie and threw it in the wastebasket. His wife pulled it out, brushed off the cigarette ash, and told him to keep going.",
    what_happened: null,
    sources: [
      "https://www.bostonglobe.com/2024/04/04/arts/stephen-kings-first-horror-novel-carrie-50th-anniversary",
      "https://www.mentalfloss.com/literature/authors/how-stephen-kings-wife-saved-carrie-and-launched-his-career",
    ],
  },
  {
    // Fixed: "dead end" was the university's view, not colleagues'. Dropped the
    // Chronicle link (paywalled, could not be checked).
    person: "Katalin Karikó",
    period: "1990–2013",
    tag: "career",
    what_tried:
      "Through much of the 1990s she wrote grant applications for mRNA research, and the rejections piled up. By 1995 the University of Pennsylvania had demoted her, and her pay fell below her lab tech's. She stayed on as a lower-rung researcher, working on an idea the university had dismissed as a dead end. She met her future research partner by chance, over a photocopier. In 2013 she was pushed out of the university.",
    what_happened: "That work later paved the way for the COVID-19 mRNA vaccines.",
    sources: [
      "https://gulfnews.com/amp/story/world%2Famericas%2Fnobel-prize-winner-katalin-kariko-scientist-who-paved-way-for-mrna-vaccines-1.1696258936390",
      "https://finance.yahoo.com/news/scientist-whose-research-key-developing-201756793.html",
    ],
  },
  {
    // Cut: editors altering her poems, and the sewn booklets (not on the page).
    person: "Emily Dickinson",
    period: "1850s–1886",
    went_nowhere: true,
    tag: "creative",
    what_tried: "She wrote almost 1,800 poems. Fewer than a dozen were published in her lifetime.",
    what_happened: null,
    sources: ["https://www.emilydickinsonmuseum.org/?p=122"],
  },
  {
    // Cut: temp jobs "for energy", 2–3 a.m., stopping in 1978 (none sourced).
    // The quote is hers, as given by the Huntington.
    person: "Octavia E. Butler",
    period: "1970s",
    tag: "creative",
    what_tried:
      "After she sold her first short fiction in the early 1970s, she took odd jobs to support herself and wrote in the early morning hours before work. In her words, she had “five more years of rejection slips and horrible little jobs” ahead of her before she sold another word.",
    what_happened: "She later won a MacArthur Fellowship.",
    sources: [
      "https://www.huntington.org/exhibitions/octavia-e-butler-telling-my-stories",
      "https://daily.jstor.org/how-octavia-e-butler-became-a-legend",
    ],
  },
  {
    // Cut: "divorced", first novel near 40, poor early sales, 1965 start (the
    // Lehigh and CBC pages block automated access, so nothing could be checked
    // there; both dropped). Period changed to the source's "the 1960s".
    person: "Toni Morrison",
    period: "1960s",
    tag: "creative",
    what_tried:
      "She was a single mother raising two small boys, with a demanding job as a book editor in New York. She set her alarm for 4 a.m. every day to work before sunrise on the novel that became The Bluest Eye. Once she wrote a to-do list that filled a whole page, then crossed out everything except two things: “mothering and novels.”",
    what_happened: null,
    sources: [
      "https://www.bigissue.com/culture/film/toni-morrisons-remarkable-life-gets-the-film-tribute-it-so-richly-deserves/",
    ],
  },
  {
    // Fixed: the rejection reason (sources say editors wanted quick, easy
    // recipes, not "too long"), and the letter went to a friend, not her
    // co-authors. Dropped the dbpia.nl.go.kr link (403, a library proxy).
    person: "Julia Child",
    period: "1946–1961",
    tag: "career",
    what_tried:
      "The first meal she cooked after marrying in 1946, brains simmered in red wine, was a disaster. She didn't find her calling until her late 30s, in France, where she joined two amateur cooks writing a French cookbook for Americans. Getting it into print took nine years. In 1959 Houghton Mifflin turned it down after its editors said American women wanted quick, easy recipes. In a letter she wrote that it “may well be a book unacceptable to any publisher.”",
    what_happened: "Knopf published it in 1961.",
    sources: [
      "https://www.washingtontimes.com/news/2006/may/6/20060506-112345-1245r/",
      "https://www.themarginalian.org/2012/08/15/as-always-julia/",
    ],
  },
  {
    // Cut: the computer-science detail (IMDb trivia, page blocked) and the 1990
    // date (no source gives the contest year).
    person: "Ang Lee",
    period: "1980s",
    tag: "creative",
    what_tried:
      "He failed Taiwan's college entrance exams twice, a deep disgrace in his family. After film school in New York, he spent six years looking for a film project. He wrote screenplays and stayed home with the kids while his wife, a microbiologist, supported the family.",
    what_happened: "Two of those screenplays won first and second prize in a Taiwanese government contest.",
    sources: ["https://www.cbsnews.com/news/up-from-obscurity", "https://ebsco.com/research-starters/film/ang-lee"],
  },
  {
    // Fixed: the drugstore year is 1938 in the source. Cut: "late 70s".
    // Dropped artnet (403, an artworks listing).
    person: "Grandma Moses",
    period: "1918–1938",
    tag: "creative",
    what_tried:
      "She worked as a hired hand on farms from age 12, then spent nearly two decades as a tenant farmer with her husband while raising five children. Her earliest surviving painting, from 1918, covered the fireboard in her parlor after she ran out of wallpaper. She took up painting with serious purpose only in her 70s, when arthritis ended her embroidery.",
    what_happened: "In 1938 a collector spotted her paintings in a drugstore window and bought every one.",
    sources: [
      "https://www.smithsonianmag.com/smithsonian-institution/in-her-70s-grandma-moses-began-painting-lovely-scenes-of-rural-life-then-she-became-an-icon-180987732/",
    ],
  },
  {
    // Cut: "after he was already famous" and "at 58" (not stated). Repayment is
    // to "authors, friends and relatives", as the source puts it.
    person: "Mark Twain",
    period: "1880s–1890s",
    went_nowhere: true,
    tag: "career",
    what_tried:
      "He sank a fortune into a three-ton typesetting machine that worked well only on the rare occasions it ran. He also lost money on a watch company, self-adjusting suspenders and a way of printing illustrations. In 1894 his publishing company went bankrupt and he declared personal bankruptcy. He went on a world speaking tour to repay his authors, friends and relatives every cent, though the law didn't require it.",
    what_happened: null,
    sources: ["https://www.loa.org/?p=4137", "https://www.empireadc.org/search/catalog/nelmc_4522"],
  },
  {
    // Fixed: she was 39, not 40, when she couldn't find a dress. The quote is
    // about starting her own company (CNBC).
    person: "Vera Wang",
    period: "1968–1990",
    tag: "career",
    what_tried:
      "She trained as a figure skater and didn't make the 1968 Olympic team. She spent 17 years at Vogue and lost out on the editor-in-chief job. Then she became a design director at Ralph Lauren. At 39, planning her wedding, she couldn't find a dress she wanted. Her father kept encouraging her to start her own business, but she hesitated: “I thought maybe it's just too late for me.”",
    what_happened: "She opened her own salon in 1990.",
    sources: [
      "https://www.cnbc.com/2021/05/18/vera-wang-on-starting-her-company-at-40-.html",
      "https://www.fbcnews.com.fj/?p=700220",
    ],
  },
  {
    // Cut: "at night" and "young, inexperienced animators" (Wikipedia calls them
    // pioneers). Added the Union Station detail, which Wikipedia states. Dropped
    // abi.org (a repost of a law-firm blog; nothing left that needs it).
    person: "Walt Disney",
    period: "1921–1923",
    tag: "career",
    what_tried:
      "While working at the Kansas City Film Ad Company, he began experimenting with animation at home, using a borrowed book and a camera. In 1921 he started a small studio, Laugh-O-Gram. Its distributor went bankrupt before paying what it owed, and he ended up living in the office and bathing once a week at Union Station. In 1923 the studio went bankrupt. He sold his movie camera to buy a one-way train ticket to California.",
    what_happened: null,
    sources: [
      "https://www.archives.gov/kansas-city/highlights/disney-bankruptcy",
      "https://en.wikipedia.org/wiki/Laugh-O-Gram_Studio",
    ],
  },
  {
    // Cut: "Geisel put the number at 27" (he gave counts from 20 to 29). The
    // book is not named; the estate withdrew it in 2021.
    person: "Dr. Seuss (Theodor Geisel)",
    period: "1936–1937",
    tag: "creative",
    what_tried:
      "His first children's book was rejected by dozens of publishers. After yet another rejection, he was walking down Madison Avenue, planning to burn the manuscript, when he ran into a Dartmouth classmate who had just become an editor of children's books at Vanguard Press.",
    what_happened: "Vanguard published it in 1937.",
    sources: [
      "https://home.dartmouth.edu/news/2010/06/and-think-it-happened-dartmouth",
      "https://en.wikipedia.org/wiki/And_to_Think_That_I_Saw_It_on_Mulberry_Street",
    ],
  },
  {
    // Cut: "roughly a decade", "to support his family", "taught himself" (not on
    // the page). Kept the page's own doubt about the door.
    person: "Harrison Ford",
    period: "late 1960s–1975",
    tag: "career",
    what_tried:
      "Columbia Pictures cut short his seven-year contract after 18 months, and studios kept sending him out for TV parts. In the late '60s, nearly 30, he took up carpentry to make a living, with no more training as a carpenter than he'd had as an actor. In 1975 he was at the offices where George Lucas was casting, hanging a door, or maybe a wall panel; accounts differ. Lucas asked him to read lines opposite actors trying out for Princess Leia.",
    what_happened: null,
    sources: ["https://grantland.com/features/harrison-ford-career-arc/?print=1"],
  },
  {
    // All claims supported. Added the source's detail about fried chicken.
    person: "Harland Sanders",
    period: "1930–1952",
    tag: "career",
    what_tried:
      "In 1930 he began serving meals to truck drivers at an old family dining table wheeled into the front of his gas station in Corbin, Kentucky. Fried chicken wasn't on the menu at first because it took too long to make.",
    what_happened: "His first franchisee, in 1952, was a friend who ran a restaurant in Salt Lake City.",
    sources: ["https://www.history.com/articles/8-facts-real-colonel-sanders-kfc"],
  },
];

const dryRun = process.argv.includes("--dry-run");

for (const s of STORIES) {
  if (!s.person || !s.what_tried || !s.sources?.length) throw new Error(`Incomplete story: ${s.person}`);
  for (const u of s.sources) {
    if (new URL(u).protocol !== "https:") throw new Error(`Non-https source for ${s.person}: ${u}`);
  }
}

if (dryRun) {
  for (const s of STORIES) {
    console.log(`\n${s.person}, ${s.period}\n${s.what_tried}`);
    if (s.what_happened) console.log(`What happened: ${s.what_happened}`);
    if (s.went_nowhere) console.log("Went nowhere.");
    console.log(`Sources: ${s.sources.join(" · ")}`);
  }
  console.log(`\n${STORIES.length} stories (dry run, nothing inserted).`);
  process.exit(0);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
if (!url || !secret) {
  console.error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY must be set in .env.local.");
  process.exit(1);
}
const supabase = createClient(url, secret, { auth: { persistSession: false } });

const { data: existing, error: readError } = await supabase.from("stories").select("person").eq("type", "famous");
if (readError) {
  console.error(`Could not read existing famous stories: ${readError.message}`);
  process.exit(1);
}
const have = new Set(existing.map((r) => r.person));

// Stagger approved_at a minute apart so the feed order matches STORIES.
const now = Date.now();
const rows = STORIES.map((s, i) => ({ ...s, i }))
  .filter((s) => !have.has(s.person))
  .map(({ i, ...s }) => ({
    type: "famous",
    status: "approved",
    approved_at: new Date(now - i * 60_000).toISOString(),
    ...s,
  }));

const skipped = STORIES.length - rows.length;
if (rows.length === 0) {
  console.log(`Nothing to insert: all ${STORIES.length} famous stories already exist.`);
  process.exit(0);
}

const { error } = await supabase.from("stories").insert(rows);
if (error) {
  console.error(`Insert failed: ${error.message}`);
  process.exit(1);
}
console.log(`Inserted ${rows.length} famous stories${skipped ? `, skipped ${skipped} that already existed` : ""}.`);
