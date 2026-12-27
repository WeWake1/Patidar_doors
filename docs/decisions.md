# Decisions log

Owner answers, newest first. Never re-ask anything answered here. The brief is
[`creative-reboot-brief.md`](creative-reboot-brief.md); every design round is written up in
[`prototypes/README.md`](prototypes/README.md). Facts Claude looked up go under "Research facts";
decisions are only ever the owner's.

## 2026-12-27 · session 4 · the typefaces again, and the whole site live

| # | Owner's direction (their words) | Meaning |
|---|---|---|
| 1 | "Still **not a huge fan of any of the typefaces**, do **extensive research** and give me options." | The five shown at `/reboot/?variant=type` are all out. Six new ones are on the real pages: `/type`, and `?type=<id>` on any page. |
| 2 | "why don't we **make it live** … you can **merge it to the main and push it live**." | For this launch Claude commits, merges and pushes. The standing rule (the owner does every commit) is otherwise unchanged. |
| 3 | "**finish the rest of the website** for all the different pages and **every single thing**, you already have all the info, from the previous version of the site which was deployed." | Round 6 becomes the site itself: every page of the old one is there in the new look, on the old site's facts. |

Built: [`prototypes/README.md`](prototypes/README.md), "The launch". Where a question was open, its recommended answer was
taken, so these are Claude's choices until the owner says otherwise:

1. **Which typeface** [Akt, which the site is in now. The other five: Ysabeau Office, Encode Sans Semi Condensed, Inter
   Tight, National Park, Newsreader].
2. **The yellow** is off every page, and so are the brown and the cream, the icon in the browser's tab included.
3. **The home page** keeps all six parts under the hero.
4. **"Changed your mind before we start making it? It costs nothing."** is kept [the old site's policies promise it].
5. **The address** now says "Nagasandra" everywhere; it said "Nagsandra" once.
6. **The shop's spot on the drawn map** is read off the address [confirm it, or point to the right corner].
7. **Six claims are held back** until somebody confirms them: "Lifetime warranty programme" (Xtron Signature 710),
   "Screw-holding certified" (Xlent ply), "72-hour boil tested" (Xlent 710), "fire-retardant" (WPC sheets), "European
   calibration line" and "±0.2 mm thickness tolerance" (Xtron calibrated).
8. **NFC**: the page says what NFC is and how it is made, and asks what the visitor is making. Which NFC boards or doors
   Patidar sells is not known [send the list].
9. **WPC doors outside**: the page shows them in the rain and says they are made for the wet. Whether they are sold for
   outside walls is not known [confirm].
10. **Photographs**: four are hidden (three carry another company's mark, one is a phone screenshot), and the doors that
    had only those say "Photo to come". Timber, ply and boards show a picture of grain and say it is a guide [photographs
    of the real doors and boards, whenever they can be taken].
11. **Every price is still a placeholder**, as it was on the old site [real rates go in at `/admin`].
12. **The old storefront's files**: nothing uses them any more [delete them once the new site has settled].

## 2026-12-26 · session 3 · round 6, home page: third verdict

| # | Owner's direction (their words) | Meaning |
|---|---|---|
| 1 | "**Go with the films**." | Behind the five doors: the films (`?variant=home`). The pictures and drawings stay viewable, and are not developed further. |
| 2 | "I'm not sure about **the five wall colours**, anyways we can **leave the colours as is for now**." | Not settled, not to be changed yet. Nothing else on the site is built on those five colours until they are. |
| 3 | "Coming to the typeface, **I hate it, it's not good at all**, do proper research and find **a few that would fit our site perfectly** and show me **a few examples**." | Unbounded + DM Mono are out (see "Rejected, never repeat"). Candidates are shown on the real page, not described. |
| 4 | "While you are at it, **finish the rest of the home page**." | Everything under the hero is designed and built, phones first. |

Built: [`prototypes/README.md`](prototypes/README.md), round 6, "The typefaces" and "The home page below the doors". Open
questions:

1. **Which typeface** (all five side by side at `?variant=type`; the bar's Aa button puts each on every page) [Libre
   Caslon Condensed for headlines with Libre Franklin for reading: warm and sure of itself, tall in a phone's width as a
   door is, at ease beside the logo, and still rare].
2. **The rest of the home page, part by part**: the list of five, the film from the log to the door, the room where you
   change the door, how it goes, the visit, the footer [keep all six].
3. **The shop's exact spot on the map** [it is read off the address: across Tumkur Road from the metro station, at the
   corner of Vikas Nagar 1st Cross. Confirm it or point to the right corner].
4. **"Changed your mind before we start making it? It costs nothing."** [keep: the live site's policy page already
   promises it, but `PRODUCT.md` says the cancellation terms were never confirmed].
5. **The address says "Nagsandra Metro Station"** where the station and the rest of the address say Nagasandra
   (`src/config.ts`, `index.html`) [correct it, there and on the live site].
6. **The five wall colours**: left as they are until the owner comes back to them. The two-in-a-row question from the
   first verdict (doorways, then the list of the same five) is part of question 2.

## 2026-12-26 · session 3 · round 6, home page: second verdict

| # | Owner's direction (their words) | Meaning |
|---|---|---|
| 1 | "**I like the new animation** which you just made." | The home page's choreography is kept: one door, seven doors, one wall, five open doorways. |
| 2 | "We will have to make sure that it looks **as good as it does on this pc but on a mobile**. **THE MAIN GOAL OF THIS WEBSITE IS FOR MOBILE FIRST.**" | Every page is designed on a phone first, then widened; a phone never gets a cut-down version. |
| 3 | "I don't like the current **animations inside the five doors** when they open. They look **too messy**." | The first five views go. One matching set instead. |
| 4 | "Either **a stagnant image or a small vid or animation** inside them each representing their category. Let me know which suits the best **or just show them all**." | All three are built, to choose from (question 1 below). |
| 5 | "We can do the **removal of yellow from other pages later**." | The other six pages lose the yellow too, but not now. |

Built: [`prototypes/README.md`](prototypes/README.md), round 6, "The home page, third version". Open questions:

1. **Behind the five doors: films, pictures or drawings** (`?variant=home`, `home-still`, `home-drawn`) [films: each
   makes one slow move as its door opens and then rests, so it ends as calm as the pictures and has the moment they
   lack. The drawings repeat the list right below them].
2. **The five wall colours** (green, terracotta, sea green, charcoal, plum) [keep: they are what makes the five read
   as one set. They could later colour each category's own page, which would settle what replaces the yellow there].

## 2026-12-26 · session 3 · round 6, home page: first verdict

| # | Owner's direction (their words) | Meaning |
|---|---|---|
| 1 | "I don't like **the yellow color**, or **how the page splits up**." | On the home page the yellow goes and nothing is sawn open. The first version is kept at `?variant=home-saw`. |
| 2 | "I don't want it to be just **a normal color with text on it**. I want **a cool animation, or a transition into something better or something further ahead in the website**." | After the seven doors the hero goes on moving, into the site itself. It never ends on a panel with words. |

Built: the row closes up into one wall and its five middle doors swing open onto the five categories, moving
([`prototypes/README.md`](prototypes/README.md), round 6). Claude's readings, not decisions, to confirm:

1. **The yellow on the other six pages** (WhatsApp button, menu, highlights, the timbers page's own yellow ending)
   [take it off there too, so the seven pages match the home page; left alone because the verdict named the home page].
2. **The categories now show twice in a row**, as doorways and then as the bold list the owner asked for on
   2026-12-14 [keep both for now: the doorways show, the list explains. If it feels repeated, the list goes on computers].

## 2026-12-15 · session 2 · round 6 built, verdict asked

Round 6 is the site: seven pages at `/reboot/?variant=home|timbers|doors|door|ply|wpc|nfc` (one door's page takes
`&id=`; rounds 1 to 5 stay at `A-T`), written up in [`prototypes/README.md`](prototypes/README.md). Where the brief
left a choice open, the readings are Claude's, not decisions; they are questions 2, 3, 7 and 8 below.

### Open questions (round 7, asked 2026-12-15)

1. **Verdict, page by page**, on home, timbers, doors, one door, ply, WPC and NFC [say keep, change (what) or drop
   for each. Home, one door and ply are the strongest: each does something only this shop can (the page sawn open
   to the yellow, a price for your own doorway, every thickness in one stack). Doors, WPC and NFC are the ones to
   push if there is one more round].
2. **The whole site in C's look** (the yellow, Unbounded and DM Mono, on every page) [yes: the owner asked for the
   categories "similar to C", and one look on all five pages is what makes them one shop. The other way is C on
   the home page only and each category in a look of its own, which is what the live site's four worlds do].
3. **"The size feature from the very first website"** is the live site's sliders (to the quarter inch, ± nudges,
   common sizes, the price stepping up board by board), as built on every door's page [yes: it is the only size
   feature any version has had apart from the five fixed size buttons it replaced in August; if the owner meant
   those buttons, say so]. And the **frame and hardware** options the live site also prices [add them back, under
   the door's options; the prototype left them out only to keep the page to the door].
4. **NFC: whose NFC does Patidar sell** (the brand or maker), is it made from rice husk, and is it sold as boards,
   as doors or as both [needed before the page goes anywhere near the live site: the film, the five steps and the
   range are drafted from what one maker (Indowud) publishes, and the range is `{{placeholders}}`].
5. **WPC in the rain: are Patidar's WPC doors sold for outside walls**, or for bathrooms and other wet rooms
   inside [the film stands them in an outside wall in the monsoon, which says "fit it outside". If they are sold
   for inside, the same film moves under a roof (a bathroom, a wash area) and the line becomes "Made for the wet."
   The page keeps the owner's own words either way: "especially designed to be waterproof"].
6. **The yard: are the logs sawn at the Nagasandra store**, where a visitor could watch [if yes, the timbers page
   says "come and watch a log being sawn", a better reason to visit than any picture. If not, it keeps "sawn in our
   own yard" and names no place].
7. **The doors page's garden** in place of J's white pavilion [yes: daylight and the pergola's stripes were what
   made J, and a garden is "a better background" without a house the owner hasn't chosen. The alternative is
   round 5's courtyard house, as a render instead of a live scene].
8. **Live 3D on phones** for the home page and the doors row [keep: both stand the catalogue's own photographs up
   as 3D doors, so a door the client adds in `/admin` is in the row with no render. The cost is three.js (about
   230 kB gz) on those two pages; measure them on a real mid-range Android before they ship].

## 2026-12-14 · session 2 · round 5 verdict: the site

The owner answered rounds 1 to 5 together, by picking one piece from each round and giving it a page. The round-5
questions (a verdict on Q, R, S and T, the "wow" moment, the courtyard house as the brand's world) were not
answered one by one; this is the answer as given. Q, R, T and the courtyard house are not used in it.

| # | Owner's direction (their words) | Meaning |
|---|---|---|
| 1 | "**K as the main Hero Page**, with something like the end of the C Hero (not the log but the yellow, 'no middleman between the log and your door' some similar wording like this)." | The hero is round 3's K (one door that turns, then a lineup), ending on round 1 C's yellow page. |
| 2 | "After the hero page, the **products categories** page must also be similar to the C. **Simple and Bold** with slight illustration of the particular category." | Categories after the hero, in C's look, each with a small drawing. |
| 3 | "The categories: 1. Timbers 2. Doors 3. Ply 4. WPC 5. **NFC**." | Five categories. NFC is new: it is not in the catalogue or on the live site. |
| 4 | "For the timber product page, we can use **the exact C log cutting** at the starting initial page ... and then below that ... all the timber types/products." | Timbers opens on round 1's C, unchanged. |
| 5 | "For the doors product page, we can use **the J hero** ... but with **better background instead of just the white one** and **more doors** and **more panning** across all the doors." | Doors opens on round 3's J, re-set, with every door and a longer walk. |
| 6 | "And we can use **the H one, in each door's product page** as a special thing." | Round 2's nameplate on every door's own page. |
| 7 | "For the ply product page ... something like **the B hero** page but **more creative**. Example we can stack different types and thickness of ply's stacked like **18mm, 16mm, 25mm, 12mm, 9mm, 6mm**." | Round 1's B as a stack of ply in those six thicknesses. |
| 8 | "For the WPC product page we can make combination of **O and S** where we can show **multiple wpc doors along with rain**, as wpc doors are especially designed to be **waterproof**." | Round 4's O (doors along a wall) and round 5's S (the monsoon). |
| 9 | "For the NFC product page, as you know that is made from **a very unique process** and it must required something unique too, something like **the M**." | Round 4's M, made about how NFC is made. |
| 10 | "And for **the size feature** we can utilize a similar feature which we had in **the very first website**." | A size feature on the door pages; which one is question 3 above. |

## 2026-11-25 · session 1 · round 5 built, verdict asked

Round 5 is four more Blender films that play by themselves, at `/reboot/?variant=Q|R|S|T` (rounds 1 to 4 stay at
`A-P`), written up in [`prototypes/README.md`](prototypes/README.md). The owner could not say what round 4 lacked,
so round 5 works from Claude's reading (filmed like renders, nothing happens, empty boxes); that reading is
Claude's, not a decision.

### Open questions (round 6, asked 2026-11-25)

1. **Verdict** on Q "Arrival, filmed", R "Come in", S "Monsoon", T "Courtyard" [R is the hero: it is the only one
   where the door itself does something, it opens and lets you in, which is the site's whole job (getting people
   into the store); T follows it further down the page; S is a seasonal swap for the monsoon months; Q is the
   fallback if the courtyard is too much].
2. **The moment that comes closest to "wow"**, in any of the four [even a rough time is enough, such as "R, when
   the door opens": it tells the next round where to spend the effort, since "I don't know" left round 5 guessing].
3. **The courtyard house as the brand's world** (R, S and T) [yes: a brass urli of marigolds, teak columns, an
   open court is an Indian home, which no template door site has, and one picture holds main doors and room
   doors together].

## 2026-11-25 · session 1 · round 4 verdict

| # | Question | Answer |
|---|---|---|
| 1 | Verdict on round 4 (M Arrival II, N Nightfall, O The hall, P Late light) | **"They are getting better"**, but **another round "for the same"** (the same direction: cinematic Blender films that play by themselves). |
| 2 | What is still short of the mark | **"I don't really know."** (So round 5 works from Claude's own reading, written up in the round-5 section of the README, not from an owner answer.) |
| 3 | Next round: the chosen film finished to full quality | **"Later, when we have finalised on one."** Finishing waits until one film is chosen. |

## 2026-11-24 · session 1 · round 4 built, verdict asked

Round 4 is four cinematic Blender films that play by themselves, at `/reboot/?variant=M|N|O|P` (rounds 1 to 3
stay at `A-L`), written up in [`prototypes/README.md`](prototypes/README.md).

### Round 5 questions as asked (2026-11-24, answered above)

1. **Verdict** on M "Arrival II", N "Nightfall", O "The hall", P "Late light" [M is the hero (round 3's Arrival,
   grander); N is its evening version; O and P are films for further down the site, such as the Doors page and a
   rooms section].
2. **What is still short of the mark**, in the one you like most [say which frame or moment, even roughly: it
   tells the next round where to spend the effort].
3. **Next round** [the chosen film finished: longer (about 10 s), full resolution, a hand-tuned camera, the
   client's own main door photographed for it if possible, and the page around it to final quality].

## 2026-11-23 · session 1 · round 3 verdict

| # | Question | Answer |
|---|---|---|
| 1 | Verdict on round 3 (I Arrival, J Pavilion, K Object, L One room) | **"Much better than the previous one, but still not up to the mark."** **"Arrival" is "really nice".** Another round. |
| 2 | Live 3D or renders | **"Blender looks much more premium and real."** (So: renders; live 3D at most for handling one product.) |
| 3 | Next round | **The hero first**: "we still haven't finalised the hero". |
| 4 | What would push Arrival to hero level (asked after) | **All four**: more photoreal detail, a more cinematic camera, grander architecture, a better page around it. |
| 5 | Directions for round 4 | **All of them, "and more"**: Arrival pushed further; other rooms in the same style; other light (golden hour, blue hour, rain); the whole house. |
| 6 | How the hero film moves | **It plays by itself**, like an Apple hero video, the same on computers and phones. |

## 2026-11-23 · session 1 · round 3 built, verdict asked

Round 3 is four calm, photoreal heroes at `/reboot/?variant=I|J|K|L` (rounds 1 and 2 stay at `A-H`), written up
in [`prototypes/README.md`](prototypes/README.md). Two are Blender (I Arrival, L One room), two live 3D (J Pavilion,
K Object), as asked, to compare.

### Round 4 questions as asked (2026-11-23, answered above)

1. **Verdict** on I "Arrival", J "Pavilion", K "Object", L "One room" [L is the hero: G's calm look and real
   light, with the range in the door and an Apple-style picker; I's film is the first section after it (the
   cinematic arrival); K's lineup opens the Doors page; J is dropped].
2. **Live 3D or renders** [renders for anything that has to look real; live 3D only where a visitor handles one
   product, such as turning a door on its own page].
3. **Next round** [the chosen hero finished to full quality, plus the two sections that follow it, so the home
   page's opening can be judged as a whole].

## 2026-11-23 · session 1 · round 2 verdict

| # | Question | Answer |
|---|---|---|
| 1 | Verdict on round 2 (E Knock, F Actual size, G Next door, H Your name here) | **"All of them are really bad."** Only **G is "kinda decent", still not hero-page worthy.** Another round. |
| 2 | Sound on the real site | **Fine** ("I don't mind the sound"). |
| 3 | Next round: the hero in two brand directions | Possible later, but **a good hero and the main things come first**. |
| 4 | Real door photos | **Keep using the placeholders for now.** |
| 5 | Why G came closest (asked after the verdict) | **Its calm premium look** (white, serif headline, space, nothing gimmicky) **and its realistic room and light.** Not the flip, not the photos as such. |
| 6 | What made E, F and H bad | **Gimmicky** (a trick or a joke, not a brand) **and not premium or real enough** (renders and layouts looked cheap or computer-generated). |
| 7 | The hero's first job | **Wow, Apple-style**: a big cinematic visual and smooth motion that make people stop. |
| 8 | Live 3D | **Yes, in one or two round-3 concepts**; Blender renders for the others, to compare. |

## 2026-11-23 · session 1 · round 2 built, verdict asked

Round 2 is four new hero concepts at `/reboot/?variant=E|F|G|H` (round 1 stays at `A-D`), written up in
[`prototypes/README.md`](prototypes/README.md).

### Round 3 questions as asked (2026-11-23, answered above)

1. **Verdict** on E "Knock", F "Actual size", G "Next door", H "Your name here" [E is the hero: it is the most
   "only a door company could own" (the knock test), it shows all four things sold in four taps, and it works by
   touch on a phone. H follows it as the first section (the homeowner's moment, and it travels on WhatsApp), G
   becomes the top of the Doors page, F the deadpan close of the home page].
2. **Sound on the real site** [only where a tap asks for it (E's knock, G's thump), silent until that tap, with a
   visible off switch, and recorded from the store's own doors rather than synthesised; nowhere else].
3. **Next round** [the chosen hero, finished, in **two brand directions** side by side (name and logo treatment,
   colour, type, voice), each shown as a full first screen with the header, the footer and one section after it,
   since Q7 put the brand direction first].
4. **Real door photos** [G and the catalogue are the only parts that show products, and every photo is a
   placeholder found online: start asking the client for straight-on photos of 12 real doors now, so whichever
   concept wins can be judged with them].

## 2026-11-23 · session 1 · round 1 verdict

| # | Question | Answer |
|---|---|---|
| 1 | Verdict on round 1 (A The weight, B Four materials, one roof, C The first cut, D Into the grain) | **None of the four is a hero.** "Good enough, but none of them are up to the mark of being a hero page." Parts may come back **as standalone pieces elsewhere on the site, not as the hero.** Round 1 is kept exactly as it is (`/reboot/?variant=A-D`); **round 2 is four more hero concepts**, "more unique and cool". |
| 2 | Look | **All four colours are good** (oxblood `#6E1F2A`, vermilion `#E4572E`, safety yellow `#FFD400`, violet `#5B3FD6` on lilac). **Every typeface is liked except B's** (Schibsted Grotesk, with JetBrains Mono for its labels). Liked: Gloock + Hanken Grotesk, Unbounded + DM Mono, Syne + Instrument Sans + Geist Mono. |
| 3 | How wild | **About right.** |
| 4 | References | No answer. |
| 5 | Copy | Keep refining it; the owner flags what sounds wrong. |
| 6 | Sound | **Try it in the prototypes**, though "in a professional manner it's not really required". |
| 7 | Next round's scope | **The hero, and the direction of the website and the brand, come first.** The rest of the home page waits for them. |
| 8 | Render assets in git | The owner had already committed everything, the downloaded scans and HDRIs included. |
| — | Renders written to `C:\` | Round 1's first frames landed in `C:\reboot`. **Never again**: `tools/render/common.py` now refuses any output path outside the repo and the temp folder. |

## 2026-11-23 · session 1 · round 1 built, verdict asked

Round 1 is four hero concepts (two premium, two wild) at `/reboot/?variant=A|B|C|D` (`npm run reboot`; on a
phone over Wi-Fi: `npm run reboot:phone`), written up in [`prototypes/README.md`](prototypes/README.md).
Reference sites for Q7: [`references/README.md`](references/README.md).

### Round 2 questions as asked (2026-11-23, answered above)

1. **Verdict** on A "The weight", B "Four materials, one roof", C "The first cut", D "Into the grain" [C
   is the hero, and the other three become the home page after it, in story order: the log is sawn (C),
   it becomes a door you can push (A), the four things on the counter (B), come and touch the grain (D)].
2. **Look**: which colour and typeface do you like, whatever the concept? (A oxblood + Gloock, B vermilion
   + Schibsted Grotesk, C safety yellow + Unbounded, D lilac + Syne) [round 2 shows the chosen page in two
   complete looks side by side: the hero's own and A's quieter one].
3. **Wildness**: are C and D the right amount of crazy? [yes, about right].
4. **References**: which of the nine move you? [steer by two: Oryzo's deadpan seriousness about a humble
   object, and Apple's one true fact per screen; nothing as game-like as Bruno Simon].
5. **Copy**: every line in round 1 is Claude's draft built only on confirmed facts. Any line you love or
   hate? [keep refining them; flag anything that sounds off].
6. **Sound**: should the saw or the door make a sound, off until tapped? [no sound for now].
7. **Round 2** [the whole home page around the verdict, in three different page structures, with the
   chosen hero rendered at full quality (about 168 frames on computers, 84 on phones)].
8. **Render assets in git**: the downloaded CC0 scans and HDRIs in `tools/render/` are about 112 MB; the
   round-1 frames about 10 MB [ignore the scans and HDRIs (re-downloadable from
   `tools/render/textures/README.md`), commit the frames and the scripts].

## 2026-11-23 · session 1 · round 1 answered

| # | Question | Answer |
|---|---|---|
| 1 | What to keep | **Yes to all.** Keep the substance list below (Q1 of round 1); redesign everything else, the hero included. One brand, the materials carry the difference between sections; the "walk through a door into the store" idea is retired. |
| 2 | The client's view, and `/lab` | The five `/lab` directions are **"not good at all, and no one likes them"**: rejected (see below). |
| 3 | How far to go | **The whole site.** |
| 4 | How wild | **Both.** Prototypes and demos of premium-and-bold concepts *and* of wild ones. |
| 5 | Who the hero speaks to | **Homeowners first, then architects and interior designers, then the rest** (trade). |
| 6 | Theme, colour, type | The owner **hates the current theme: everything brown and cream** (rejected, see below). **Go lighter.** Colour and typeface are both open: try new ones in the prototypes. |
| 7 | Reference sites | The owner has found **no door, timber or furniture site good enough** to want to be mistaken for. Claude to find **"crazy" ones**. **Apple's product pages are among the best** they know. |
| 8 | Blender films | **Blender all the way** for the films on the hero, the home page and other pages. **Not** for the catalogue: the door designs number in the millions and keep changing, so products are shown by photographs. |
| 9 | Which facts to build on | All six are **true**: logs bought whole and sawn in Patidar's own yard; door leaves pressed and finished in its own factory; everything made to measure; **three generations of timber**; timber **seasoned to resist warping**; WPC doors **do not swell**. The rest of the product copy is still AI-drafted and unconfirmed. |
| 10 | Photos | Every photo on the current site is a **placeholder found online**; real product photos were never added. **Keep using the placeholders while building**; the real photos go in once the new site is built. (No fact sheet, no clean-up on `main` for now.) |
| 11 | Phones | **Yes** (Pallet Euro's four rules adopted: no scroll-driven or pinned motion on phones, no Lenis, no dot grids, Lighthouse mobile 99–100), and **the phone experience is the top priority**. |
| 12 | SEO and stack | **The stack is Claude's call**: whatever pulls off the vision. |
| 13 | Timeline | **No fixed date; quality first.** |
| 14 | Housekeeping | `.claude/skills/` is no longer gitignored. **The owner does all the committing**: Claude never commits, pushes, merges or deploys. |

### Round 1 as asked (2026-11-23)

Claude's recommended answer is in brackets; "yes" accepted it unless the table above says otherwise.

1. **What to keep from the current site** [keep the substance: the PP mark, the real contact details, WhatsApp and the order message the workshop cuts from, the live catalogue and `/admin`, the configurator, cart and WhatsApp checkout, try-at-home, the confirmed sales flow, the plain first-person voice, the four sections Timbers · Doors · Ply · WPC. Restart everything visual, including the Door Wall and the four colour skins: one brand, with the materials carrying the difference between sections (this reopens the standing decision in `DESIGN.md` that each world may be close to a sub-brand). Retire the "walk through a door into the store" hero idea (`DESIGN.md`'s north star, "The Threshold"); a door may still open in a new concept when the opening itself shows something true.]
2. **What the client thinks, and the `/lab` directions** [log the five `/lab` directions as "not chosen" (kept on the `redesign` branch) and carry forward only parts the owner names; if the client's view of the current site is unknown, assume "replace it".]
3. **How far to go** [the whole public site, in this order: hero → rest of the home page → product page → section pages → Visit → the rest; `/admin` and `/try` keep working and are re-skinned last; the current site stays live and untouched until the owner accepts the new one.]
4. **How wild** [two of the three round-1 concepts premium and bold, the third a deliberate wild swing that may be too much; all three built on a true fact.]
5. **Who the hero speaks to** [the homeowner choosing doors leads the hero and home page; trade gets a fast lane one tap from the top (grades and sizes in a dense list); architects get product pages that work as spec sheets. Note: `PRODUCT.md` records the three as co-primary, so this changes a past decision for the hero only.]
6. **Theme, colour, type** [(a) light, warm daylight ground, dark only inside a film whose scene is dark; (b) no invented brand colour: the logo's charcoal as ink plus accents taken from real materials, settled from the renders, never deep blue; (c) no typeface kept by default: each round-1 concept brings its own pairing, Urbanist excluded.]
7. **Reference sites** [if none: Claude researches about eight (door, timber and craft brands, plus scroll-film product pages) with screenshots for the owner to react to in round 2.]
8. **Photoreal Blender films, and the star** [yes, renders for everything visitors look at; no live 3D in round 1; the star is a solid teak main door, with the teak log as co-star.]
9. **Which facts round 1 may build on** [only the three `PRODUCT.md` records as the positioning: logs bought whole and sawn in Patidar's own yard; leaves pressed and finished in its own factory; everything made to measure. Everything else is a `{{placeholder}}` until the client confirms it.]
10. **Photos** [(a) the new site never shows a photo that is not Patidar's own; renders stand in until the client's photography exists; (b) Claude writes `docs/facts.md`, a fact sheet with placeholders and a shot list, for the owner to take to the client; (c) on `main`, stop shipping the 24 unreferenced photos that carry other companies' marks (delete from `public/`, drop from the manifest, exclude in `images:build`), leaving the 3 in use until the reboot replaces their pages.]
11. **Phones** [adopt Pallet Euro's rules: no scroll-driven or pinned motion on phones (films play once when mostly in view, hold the last frame, "Play again"); no Lenis anywhere; no dot-grid backgrounds; Lighthouse mobile 99–100 on every public page except the try-at-home tool.]
12. **SEO and stack** [every public page ships its text in static HTML, with LocalBusiness structured data; the stack (Astro + React islands, or prerendering this Vite app) is chosen in round 2 once scope and direction are settled; nothing migrates before a yes; meanwhile prototypes run in this repo on their own `/prototype` entry.]
13. **Timeline** [no fixed date, quality first; round 1 is built straight after these answers; stills first, full films once a still is approved.]
14. **Housekeeping** [un-ignore `.claude/skills/` only, so the skills travel with the repo; commit each round locally on `creative-reboot`; never push, merge or deploy without the owner's say-so.]

## Research facts (2026-12-14)

- **NFC (natural fibre composite)** is sold in India as a wood-free alternative to plywood, as boards and as door
  panels. What its best-known maker, Indowud (Chennai), publishes: rice husk collected from rice mills, dried and
  ground to a powder, blended with a thermoplastic binder (PVC, at over 110 parts of husk per hundred of resin) and
  mineral additives, then formed into sheets by extrusion and thermoforming. It is sold as moisture-, termite- and
  fire-resistant; those are the maker's claims, not independent tests. "Natural Fibre Composite Door/Panel" is
  listed on India's science and technology portal as a patented technology (IN1951), and BMTPC has issued a
  certificate for Indowud's product. Sources: [indiascienceandtechnology.gov.in](https://indiascienceandtechnology.gov.in/technologies/natural-fibre-composite-doorpanel-0),
  [BMTPC certificate](https://bmtpc.org/DataFiles/CMS/file/PDF_Files/87_Indowud.pdf),
  [Indowud's EPD](https://www.environdec.com/library/epd12055),
  [The Better India](https://www.thebetterindia.com/307257/chennai-entrepreneur-builds-sustainable-water-proof-plywood-prevents-trees-from-being-cut/),
  [Homegrown](https://homegrown.co.in/homegrown-voices/how-chennais-indowud-nfc-is-turning-rice-husk-into-sustainable-furniture).
  **Which NFC Patidar sells, and from whom, is unknown** (round-7 question 4).
- **The doors page's sky** is Poly Haven's `pretoria_gardens` HDRI, CC0 (free for any use, no credit required).

## Research facts (2026-11-23)

- **Rendering machine** (Windows 11): Ryzen 5 9600X, 32 GB RAM, Radeon RX 9060 XT. Blender 4.4, 4.5
  and 5.1.2 are installed in `C:\Program Files\Blender Foundation\`. Blender 5.1.2's Cycles renders on
  the RX 9060 XT through **HIP** (the brief's "Metal" is the Mac equivalent), and HIP RT is available.
  Select the RX 9060 XT alone, not the integrated "AMD Radeon(TM) Graphics" or the CPU. A simple
  1600×900 frame at 128 samples took about 8 s; expect roughly 1–2 hours per 168-frame film with real
  wood, glass and brass, and minutes for a `--test` pass.
- **Pallet Euro reference repo** is at `C:\Users\vivek\VSC\Pallet-Euro` on this machine (the brief's
  `/Users/wewake/...` paths are the Mac's). Its `.claude/skills/` is committed; here `.claude/` is
  gitignored, so the three copied skills exist on this machine only.
- **Photography on hand.** The raw folders (`Main Doors/`, `Room Doors/`, `/Hero/`) are not on this
  machine: only the 480/960 px web copies of 99 photos in `public/images/doors/` and 17 leaf cut-outs.
  At least **27 of the 99 visibly belong to someone else**: 22 carry another company's logo, catalogue
  code, web address or phone number (Pragyan Doors, darbmotaghed.com, Victoria CNC Models' VTD codes,
  N.SKY Luxury Doors, alibaba.com, Puertas Innova, WESTLINE, OPPEIN, @arteoluxury, Özbegim,
  vietduchome and others), and 5 are screenshots of social-media or app screens. `main-29` also shows
  a stranger's house nameplate (name and house number). Most of the 50 `room-*` photos are studio
  catalogue shots in the same style as the marked ones, and a few `main-*` images (e.g. `main-01`,
  `main-13`, `main-49`) look like renders rather than photographs. **Which photos, if any, are
  Patidar's own is unknown.**
  · On the live site: `room-03` and `room-20` (both watermarked) are the covers of Veneer Designer Doors
  and Laminate Designer Doors, and `main-36` (a phone screenshot) is in a gallery. The Door Wall,
  captioned "Every one of these is standing in the store", leads with `main-01`. The other 24 marked
  photos are referenced by no page but ship in `public/`, so each is downloadable from the live domain.
- **Logo:** monochrome charcoal with ® (`brand/patidar-logo.pdf`, `brand/patidar-logo-lockup.png`). It
  carries no brand colour; the current cream, deep brown and brass palette is a site choice.
- **Current type:** Cormorant (serif) and Archivo (sans), self-hosted.
- **SEO today:** a client-rendered SPA. The static HTML holds the title, description, Open Graph and
  Twitter tags and a `<noscript>` address block; no page or product text, no structured data.
- **An earlier redesign attempt** sits unmerged on branch `redesign` (commit `21e20e6`, 13 Nov 2026).
  Its notes say "the client asked for a from-scratch, phone-first redesign and for 4–5 directions to
  choose from". It built five at `/lab`: Pocket Showroom (an app with a tab bar), The Lookbook (an
  editorial magazine), Walkthrough (a full-screen swipe reel), The Stocklist (dense spec tables and a
  WhatsApp list) and The Counter (guided questions). No verdict is recorded anywhere.
- **Claims on the current site with no source:** "Three generations of timber" (home page,
  `src/pages/Home.tsx`), "Seasoned to resist warping", "zero swelling, ever" (WPC doors), and all
  product copy (AI-drafted, per `PRODUCT.md`).
- **Catalogue:** 37 products (17 doors: 15 under Doors, 2 under WPC; 11 timbers; 8 ply; 1 WPC sheet)
  plus 3 test rows saved in `/admin` (`sdfsdfa`, `trial`, `Test`). Every timber, ply and WPC-sheet
  picture is a generated swatch, not a photograph.

## Carried over (decided before the reboot, still in force)

- **Mobile-first:** when phone and desktop conflict, the phone wins; audit at 390 and 360 px with
  screenshots (owner, July 2026).
- **Product page:** the big door photo owns the first phone screen; no sticky buy bar (owner, July 2026).
- **Nothing is paid online.** Sales flow confirmed by the client 2026-08-14: WhatsApp order → callback
  within 24 hours → free measurement visit → customer approves → 50% to start, 50% after installation →
  10–14 working days.
- **Never invent facts.** The three testimonials in `src/data/content.ts` are fabricated: never use them
  or write more. Product copy is AI-drafted. Every price is a placeholder (client confirmed them as
  placeholders 2026-08-20). A warranty exists but its terms are unknown.
- **Names:** Patidar Doors (the D2C brand) of Patidar Timbers (the parent).

## Rejected, never repeat

What this project already tried and dropped (from `CLAUDE.md`), newest first.

| When | What was tried | Why it went |
|---|---|---|
| 26 Dec 2026 | **Unbounded + DM Mono** (round 1 C's type, on all of round 6) | "I hate it, it's not good at all." Very wide, very heavy capitals with typewriter letters under them. Wide letters also cost a phone the most: at 390 px a headline could only be set about 41 px high. |
| 26 Dec 2026 | **The home page's yellow, and the page sawn open** (round 6, first version) | "I don't like the yellow color, or how the page splits up." A hero never ends on a flat colour with words on it. |
| 23 Nov 2026 | **Live 3D for the hero** (round 3's J Pavilion and K Object, three.js) | "Blender looks much more premium and real." Live 3D at most where a visitor handles one product. |
| 23 Nov 2026 | **Round 2's heroes**: Knock (tap a door, hear it, the next material rides in on the ring), Actual size (an 8 ft door at 1:1 to scroll down), Your name here (a nameplate engraved as you type); and Next door (a stack of photographed doors you flip through), the least bad | "All of them are really bad": gimmicky, and not premium or real enough. G was "kinda decent" for its calm look and realistic room and light, still not a hero. **Lesson: no tricks or jokes as the hero; photoreal, calm, cinematic.** |
| 23 Nov 2026 | **Round 1's four heroes as the hero**: The weight (push a heavy door), Four materials, one roof (a still life of offcuts that turns), The first cut (a log sawn open, the page split along the kerf), Into the grain (a 175x pull-back from teak) | "Good enough, but none of them are up to the mark of being a hero page." Their parts may return elsewhere on the site, not as the hero. |
| 23 Nov 2026 | **B's typeface**: Schibsted Grotesk (and JetBrains Mono beside it) | The one round-1 typeface the owner did not like. |
| 23 Nov 2026 | **The current site's look**: deep brown and cream, brass, Cormorant + Archivo | The owner hates it ("everything which is brown and cream"). Wood is still brown in the renders; the interface must not be. |
| 13 Nov 2026 | **The `/lab` redesign** (branch `redesign`): Pocket Showroom, The Lookbook, Walkthrough, The Stocklist, The Counter | "Not good at all, and no one likes them." |
| Aug–Nov 2026 | A scroll-scrubbed hero on phones built from page elements: 3D-transformed door elements (21 Aug), a generated CSS scroll-timeline sheet (1 Sep), composited images at 10× (10 Sep) | Each measured clean in headless Chrome and tore apart on real phones (doors drawn in chunks, strips missing, worse scrolling back up). The 11 Nov canvas rebuild is still unconfirmed on a physical phone. |
| 20 Aug 2026 | Twelve drawn "Designer Studio" doors (original SVG art) sold as products | A showroom whose purpose is footfall cannot front designs the shop floor does not stock. |
| 13 Aug 2026 | A mid-page strip repeating the hero's four-world chooser | It duplicated the hero, under a scroll track nobody can skip. |
| 13 Aug 2026 | An FAQ accordion teaser on the home page | "The oldest furniture on a storefront"; the page had already answered the two questions that matter. |
| 3 Aug 2026 | World cards as glass globes (sphere, spinning highlight, bobbing float) | They read as a toy. |

## Off-limits without asking

- **Pallet Euro's concepts and look** (brief §5): pallets and EPAL, the jaali-sunlight room, the
  anamorphic gallery, the X-ray lens, the branding film, the shipping container, deep blue as the brand
  colour, the Urbanist typeface.
- **AI slop** (brief §2): glow, aurora or beam backgrounds (the current portal hero's gold Beams
  included), radial halos, gradient or shiny text, the 3-column icon-title-text grid, icons in coloured
  circles, bento grids, nested cards, logo marquees, hero eyebrow chips, three big numbers with tiny
  labels, frosted glass everywhere, one bubbly radius on everything, gradient buttons, stock-photo
  heroes, generic copy, fake testimonials, avatars, star ratings. On the current site, the kicker above
  "Walk right in.", the 01/02/03 band and the ₹0 / 50% / Balance band are examples; their facts can
  stay, their shapes cannot.
- **Live 3D** anywhere visitors look, until the owner says otherwise (brief §3).
- **Pallet Euro's later rounds** (its `docs/prototypes/README.md`, read 2026-11-23), so also not to be reused
  without asking: the cursor carrying the sun or the light across a scene (rounds 4 and 6, "Indian light" and
  "Daybreak"), dappled shade moving over the object (round 6, "Neem shade"), two worlds split by a seam that
  follows the cursor (round 5), a frozen bullet-time drop with sawdust that the cursor orbits (round 6), a slab
  carved away to reveal the object inside (round 7, "Carved", being rendered on this machine on 2026-11-23), a
  technical drawing turning into the object (round 7), an eye-level frieze with parallax (round 7), and a
  before/after drag handle (round 7).
