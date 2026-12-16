// The famous stories ("clippings") that scripts/seed-famous.mjs inserts,
// newest first: the order the Famous tab shows them in. Kept apart from the
// seed script so tests can read them without connecting to anything.
//
// Sources: every link the story's .md file lists, in its order, minus links
// that were dead when checked (2026-12-15). Where a page has moved, the link
// is the page's new address. tests/famous-stories.test.ts lists the dead and
// moved links and checks every card against its file.
//
// `went_nowhere: true` marks the stories whose effort didn't end in success
// (migration 0003); the All view's fill-in clippings always include some.

/**
 * Batch 2, from content/famous-stories-batch-2.md (added 2026-12-15), all
 * went nowhere. Each is that file's story paragraph exactly as written, minus
 * the markdown italics (*New Life* becomes New Life), with the heading's years.
 * The file's notes stay in the file. "Michael Jordan (baseball)" is shown as
 * "Michael Jordan". Not yet checked sentence by sentence against the sources,
 * as batch 1 was.
 */
export const BATCH_2 = [
  {
    person: "Lu Xun",
    period: "1906–1918",
    went_nowhere: true,
    tag: "creative",
    what_tried:
      "He quit medical school in Japan in 1906 to write. With a few friends he planned a literary magazine called New Life. Before the first issue came out, contributors dropped out and the money was pulled, and the three who were left had nothing. In 1909 he and his brother published two volumes of translated foreign stories. In six months they sold 21 copies of the first volume and 20 of the second. Back in China, he spent several years in a quiet hostel copying ancient inscriptions. When a friend asked why, he said there was no use in it and no particular reason.",
    what_happened: null,
    sources: [
      "https://www.marxists.org/archive/lu-xun/1922/12/03.htm",
      "https://www.sixthtone.com/news/1019257",
      "https://www.thecollector.com/lu-xun-life-china-crossroads",
    ],
  },
  {
    person: "Gregor Mendel",
    period: "1850–1884",
    went_nowhere: true,
    tag: "career",
    what_tried:
      "He wanted to be a teacher. He failed the certification exam in 1850, and when he tried again in 1856 he withdrew, probably from test anxiety. He stayed an uncertified substitute teacher. From 1856 to 1863 he bred about 28,000 pea plants in his monastery's garden and counted what each generation looked like. He presented the results in 1865 and published them in 1866 in a local society's journal. Over the next 34 years the paper was mentioned about a dozen times. After he became abbot, his experiments mostly stopped. He died in 1884.",
    what_happened: null,
    sources: [
      "https://pmc.ncbi.nlm.nih.gov/articles/PMC9335201",
      "https://embryo.asu.edu/pages/johann-gregor-mendel-1822-1884",
      "https://www.jic.ac.uk/research-impact/molecules-from-nature/impact/peas/the-history-of-pea-research-at-the-john-innes-centre/gregor-mendel-the-father-of-genetics/",
      "https://pmc.ncbi.nlm.nih.gov/articles/PMC1279276/",
      "https://news-archive.exeter.ac.uk/2017/january/title_566706_en.html",
    ],
  },
  {
    person: "Vivian Maier",
    period: "1956–2009",
    went_nowhere: true,
    tag: "creative",
    what_tried:
      "She moved to Chicago in 1956 and worked as a live-in nanny for about four decades. On her days off she photographed the street, and over her life she shot more than 100,000 negatives. She printed only a small share of them and left many rolls undeveloped. In her last years her work sat in storage lockers she eventually stopped paying for, and in 2007 the contents were auctioned off. She died in 2009.",
    what_happened: null,
    sources: [
      "https://www.smithsonianmag.com/history/meet-vivian-maier-reclusive-nanny-street-photographer-20th-century-180984665/",
      "https://www.wttw.com/node/7270",
      "https://www.smithsonianmag.com/smart-news/vivian-maier-photographer-180980267/",
    ],
  },
  {
    person: "Hilma af Klint",
    period: "1906–1944",
    went_nowhere: true,
    tag: "creative",
    what_tried:
      "Between November 1906 and April 1908 she painted 111 works for a series she called The Paintings for the Temple, about one every five days. In 1908 she showed them to the spiritual teacher Rudolf Steiner. He didn't understand them, and he said the world wouldn't be ready for them for 50 years. She stopped work on the series for four years, partly to care for her blind mother. In 1922 she offered him paintings for his new headquarters, and he turned them down. She left more than 1,000 works and asked that none be shown until 20 years after her death.",
    what_happened: null,
    sources: [
      "https://www.lenbachhaus.de/blog/hilma-af-klint-painted-for-the-future-and-the-future-is-now",
      "https://www.modernamuseet.se/stockholm/en/?p=132326",
      "https://pro.guggenheim-bilbao.eus/en/did-you-know/chronology",
      "https://royalacademy.org.uk/article/hilma-af-klint",
    ],
  },
  {
    person: "Harper Lee",
    period: "1978–1980s",
    went_nowhere: true,
    tag: "creative",
    what_tried:
      "Seventeen years after To Kill a Mockingbird, she went to Alexander City, Alabama, to report a true-crime book about a strange local murder case. She rented a house, interviewed people around town and gathered court records. She worked on the book, which she called The Reverend, for years. The facts were hard to find and harder to verify. In the end she gave it up. Only one chapter is known to exist.",
    what_happened: null,
    sources: [
      "https://ajc.com/entertainment/books--literature/murder-fraud-and-writer-block/489nwkLv76VStIh5zoaLdI",
      "https://psmag.com/books/casey-cep-harper-lee-true-crime-alabama/",
      "https://www.washingtonindependentreviewofbooks.com/bookreview/furious-hours",
      "https://www.nybooks.com/articles/2019/08/15/on-beat-harper-lee/",
      "https://www.irishtimes.com/culture/books/harper-lee-new-details-of-lost-true-crime-book-revealed-1.3881871",
    ],
  },
  {
    person: "Ralph Ellison",
    period: "early 1950s–1994",
    went_nowhere: true,
    tag: "creative",
    what_tried:
      "After Invisible Man came out in 1952, he started a second novel. It was due to his publisher in 1965, and the deadline was pushed to the fall of 1967. In November 1967 a fire at his summer house in Massachusetts destroyed part of the manuscript. He kept working on it for almost three more decades. When he died in 1994, he left more than 2,000 pages and no finished book.",
    what_happened: null,
    sources: [
      "https://www.history.com/news/why-ralph-ellison-never-published-a-second-novel-during-his-lifetime",
      "https://electricliterature.com/ralph-ellisons-unfinished-magnum-opus-juneteenth-was-40-years-in-the-making/",
      "https://muse.jhu.edu/article/23338",
      "https://www.colorado.edu/asmagazine/2010/10/01/ralph-ellison-progress",
    ],
  },
  {
    person: "Satyajit Ray",
    period: "1967",
    went_nowhere: true,
    tag: "creative",
    what_tried:
      "In 1967 he wrote a science fiction script called The Alien, about a friendly visitor whose spaceship lands in a village pond in Bengal. Columbia Pictures got interested, Peter Sellers agreed to a part, and Ray flew to Hollywood to make the deal. Then it fell apart. The go-between who had pitched the film had copyrighted the script under his own name too, and took studio money that never reached Ray. Sellers backed out, calling his part incomplete. Ray answered him with a letter in rhyme. Columbia tried to revive the project for years. It was never made.",
    what_happened: null,
    sources: [
      "https://hazlitt.net/node/10616971",
      "https://www.filmcompanion.in/satyajit-ray-science-fiction-book-alien-trivia",
      "https://www.pressreader.com/india/the-free-press-journal/20180429/282626033298708",
      "https://en.wikipedia.org/wiki/The_Alien_(unproduced_film)",
      "https://www.pressreader.com/india/the-hindu-kozhikode-9WWA/20240503/282544433381377",
    ],
  },
  {
    person: "Michael Jordan",
    period: "1994",
    went_nowhere: true,
    tag: "physical",
    what_tried:
      "At 31, after three straight NBA championships, he quit basketball to play baseball for the Chicago White Sox. He hadn't played organized baseball in 13 years. The team sent him to the minor leagues, to the Double-A Birmingham Barons, and he rode the team bus around the Southern League. In 127 games he hit .202, struck out 114 times and made 11 errors in the outfield. His manager said nobody outworked him.",
    what_happened: null,
    sources: [
      "https://www.mlb.com/milb/history/michael-jordan",
      "https://www.si.com/nba/2013/02/15/15michael-jordan-playing-baseball",
      "https://bleacherreport.com/articles/2890542-michael-jordans-baseball-career-stats-struggles-highlights-and-reaction",
      "https://www.cbssports.com/nba/news/michael-jordan-baseball-highlights-former-coaches-say-the-nba-legend-showed-enough-to-make-an-mlb-roster",
    ],
  },
];

/**
 * Batch 1, from content/famous-stories.md.
 *
 * Every sentence below was checked against the sources on 2026-12-12. Claims
 * from content/famous-stories.md that no source supported were cut or
 * reworded (noted per story). Since 2026-12-15 each card lists all of the
 * file's sources, so some links back details the card no longer gives, and a
 * few couldn't be read on 2026-12-12 (noted per story).
 */
export const BATCH_1 = [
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
    // Fixed: "dead end" was the university's view, not colleagues'. The
    // Chronicle link is paywalled and wasn't checked.
    person: "Katalin Karikó",
    period: "1990–2013",
    tag: "career",
    what_tried:
      "Through much of the 1990s she wrote grant applications for mRNA research, and the rejections piled up. By 1995 the University of Pennsylvania had demoted her, and her pay fell below her lab tech's. She stayed on as a lower-rung researcher, working on an idea the university had dismissed as a dead end. She met her future research partner by chance, over a photocopier. In 2013 she was pushed out of the university.",
    what_happened: "That work later paved the way for the COVID-19 mRNA vaccines.",
    sources: [
      "https://gulfnews.com/amp/story/world%2Famericas%2Fnobel-prize-winner-katalin-kariko-scientist-who-paved-way-for-mrna-vaccines-1.1696258936390",
      "https://www.chronicle.com/article/katalin-kariko-has-thoughts-on-how-to-support-shunned-scholars-like-her",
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
    // Lehigh and CBC pages blocked automated access, so nothing could be
    // checked there; Lehigh still shows a bot check). Period changed to the
    // source's "the 1960s".
    person: "Toni Morrison",
    period: "1960s",
    tag: "creative",
    what_tried:
      "She was a single mother raising two small boys, with a demanding job as a book editor in New York. She set her alarm for 4 a.m. every day to work before sunrise on the novel that became The Bluest Eye. Once she wrote a to-do list that filled a whole page, then crossed out everything except two things: “mothering and novels.”",
    what_happened: null,
    sources: [
      "https://www.bigissue.com/culture/film/toni-morrisons-remarkable-life-gets-the-film-tribute-it-so-richly-deserves/",
      "https://scalar.lehigh.edu/toni-morrison/the-bluest-eye-1970-home-page",
      "https://www.cbc.ca/1.6489800",
    ],
  },
  {
    // Fixed: the rejection reason (sources say editors wanted quick, easy
    // recipes, not "too long"), and the letter went to a friend, not her
    // co-authors. The file's dbpia.nl.go.kr link is dead (403, a library proxy).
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
    // Cut: the computer-science detail (IMDb trivia, which couldn't be read
    // on 2026-12-12) and the 1990 date (no source gives the contest year).
    person: "Ang Lee",
    period: "1980s",
    tag: "creative",
    what_tried:
      "He failed Taiwan's college entrance exams twice, a deep disgrace in his family. After film school in New York, he spent six years looking for a film project. He wrote screenplays and stayed home with the kids while his wife, a microbiologist, supported the family.",
    what_happened: "Two of those screenplays won first and second prize in a Taiwanese government contest.",
    sources: [
      "https://www.cbsnews.com/news/up-from-obscurity",
      "https://ebsco.com/research-starters/film/ang-lee",
      "https://imdb.de/name/nm0000487/bio",
    ],
  },
  {
    // Fixed: the drugstore year is 1938 in the source. Cut: "late 70s".
    // artnet is an artworks listing; it backs nothing in the text.
    person: "Grandma Moses",
    period: "1918–1938",
    tag: "creative",
    what_tried:
      "She worked as a hired hand on farms from age 12, then spent nearly two decades as a tenant farmer with her husband while raising five children. Her earliest surviving painting, from 1918, covered the fireboard in her parlor after she ran out of wallpaper. She took up painting with serious purpose only in her 70s, when arthritis ended her embroidery.",
    what_happened: "In 1938 a collector spotted her paintings in a drugstore window and bought every one.",
    sources: [
      "https://www.smithsonianmag.com/smithsonian-institution/in-her-70s-grandma-moses-began-painting-lovely-scenes-of-rural-life-then-she-became-an-icon-180987732/",
      "https://www.artnet.com/artists/grandma-moses/artworks",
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
    sources: [
      "https://www.loa.org/?p=4137",
      "https://www.empireadc.org/search/catalog/nelmc_4522",
    ],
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
    // pioneers). Added the Union Station detail, which Wikipedia states.
    // abi.org (a repost of a law-firm blog) backs nothing left in the text.
    person: "Walt Disney",
    period: "1921–1923",
    tag: "career",
    what_tried:
      "While working at the Kansas City Film Ad Company, he began experimenting with animation at home, using a borrowed book and a camera. In 1921 he started a small studio, Laugh-O-Gram. Its distributor went bankrupt before paying what it owed, and he ended up living in the office and bathing once a week at Union Station. In 1923 the studio went bankrupt. He sold his movie camera to buy a one-way train ticket to California.",
    what_happened: null,
    sources: [
      "https://www.archives.gov/kansas-city/highlights/disney-bankruptcy",
      "https://www.abi.org/node/26196",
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

export const FAMOUS_STORIES = [...BATCH_2, ...BATCH_1];
