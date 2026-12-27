# Prototype history

Every design round, what it tried, and the owner's verdict. Screenshots are 1440 px desktop (1×) and
390 px phone (2×), WebP. Decisions themselves live in [`../decisions.md`](../decisions.md).

## The launch · the whole site (27 Dec 2026)

Folder: `launch/`. Code: `src/site/`. How it is put together is in `CLAUDE.md`, "The site since 2026-12-27".

![Phones: home, menu, a door's sizes, the nameplate, the cart, a door in a customer's doorway](launch/phone.webp)
![Computers: the home page's five doorways, and the row of doors](launch/desk-home-doors.webp)
![Computers: a door's page, and the checkout](launch/desk-door-checkout.webp)

Round 6's seven pages, finished and made the real site, with everything the old one had in the same look: the shop, a page
for every product, the visit page, questions, policies, the cart, checkout, the page after an order, try at home with its
camera, and the page for an address that is nothing. `/admin` is as it was.

New since round 6: the shop lists doors as pictures and materials as rows; a material has a page with its grain; the
door's page is laid out around the door's own shape on computers, and has the frame and hardware options back; one share
picture for WhatsApp; every page arrives as its own file with its first screen already drawn.

Speed on a phone (Lighthouse's standard test, local): home 98, doors 96, ply 98, a door's page 99.
**Not yet seen on a real phone** when this was written.

### The typefaces, second search

![The six on the home page and on a door's page, at phone size](launch/typefaces.webp)

What the best furniture, wood and door makers set their own sites in was read off their pages: Vitsœ and Frama use Univers,
Vipp and Fritz Hansen a grotesque drawn for them, Dinesen Atlas Grotesk, Carl Hansen Basis Grotesque, and the door makers
Rimadesio and Lualdi Suisse Int'l and Founders Grotesk. Nearly all pair the product with one quiet sans, and none leads with
a display face of strong character, which is all the owner had been shown. The six had to be: tall in a phone's headline,
good in capitals, clear in figures (₹ ′ ″ ×), at ease beside the logo, free and self-hosted, and not on every other site.

| `?type=` | Face | Why |
|---|---|---|
| `akt` | **Akt** (Dmitry Grenev, 2026) | Claude's pick, and what the site is in: plain, confident, quiet, and new |
| `ysabeau` | Ysabeau Office (Christian Thalmann, 2023) | The most elegant: a classic book face with the serifs off |
| `encode` | Encode Sans Semi Condensed (Impallari Type, 2017) | Tall as a door, and the nearest to the logo's letters |
| `inter` | Inter Tight (Rasmus Andersson, 2022) | The closest to Apple's own; many sites use it |
| `park` | National Park (Herstowski, Hoepner and Shellhorn, 2025) | Drawn from wooden signs cut with a router; the friendliest |
| `newsreader` | Newsreader (Production Type, 2020), with Akt for reading | The one with serifs: warm, like a well made book |

Turned down so far, never to be shown again: Cormorant + Archivo, Schibsted Grotesk + JetBrains Mono, Unbounded + DM Mono,
Libre Caslon Condensed, Gambarino + General Sans, Gloock + Hanken Grotesk, Special Gothic Condensed One, Faculty Glyphic +
Familjen Grotesk.

## Round 6 · the site (14 Dec 2026) · became the site

Folder: `round-6/`. Live at **`/reboot/?variant=home|timbers|doors|door|ply|wpc|nfc`** (`npm run reboot` opens
`home`; one door's page takes `&id=<product id>`, e.g. `?variant=door&id=burma-teak-door`; rounds 1 to 5 stay at
`A-T`). Code: `src/reboot/r6/`; renders `tools/render/r6/`; films `reboot/films/r6/`; frames `reboot/frames/r6/`
(the ply frames, the nameplate and the garden sky are read by the pages and committed; the WPC and NFC stills the
films are encoded from are gitignored).

Round 6 is not four more heroes. The owner's verdict on rounds 1 to 5 picked one piece from each round and gave it
a page of its own (the brief is in [`../decisions.md`](../decisions.md), 2026-12-14), so this round is seven pages
of one site, joined by one header and menu, in round 1 C's look throughout: Unbounded and DM Mono, the yellow
`#FFD400`, ink on a pale grey ground. The pages read the live catalogue (`useCatalog`) and the live price book, so
the doors, names and prices are the site's own (the prices are still the placeholders).

**Since then (26 Dec 2026)** the owner has turned down the yellow and the typeface. The home page has lost both, and is
now a whole page ("The home page, third version" and "The home page below the doors", below); the other six pages have
lost the typeface and still have the yellow. Which typeface comes next is open: `?variant=type` shows five.

| Page | Borrows | What you see |
|---|---|---|
| home, first version (`?variant=home-saw`) | **K** (round 3), **C**'s ending (round 1) | K's Apple-style door: it turns from three-quarters to face you, the camera comes close to its edge, six more rise beside it into a lineup ("Made to measure."). Then, as C ended, the page itself is sawn: the screen splits down the gap beside the middle door and the halves slide apart onto the yellow: "No middleman between the log and your door." Below it, the five categories as plain bold rows, each with a line drawing that draws itself on as it comes into view (a log's cut end, a door ajar in its frame, a fanned stack of ply, a door in the rain, husk grains and the board they become). Computers: the scroll drives it. Phones: it plays once (9.5 s), then "Play again". |
| timbers | **C**, exactly | Round 1's log cut, frame for frame: the blade runs down the teak log, the halves fall open, the page is sawn to the yellow: "Sawn in our own yard." Below it, every timber in the catalogue as rows, rate on WhatsApp. |
| doors | **J** (round 3), with a garden and more doors | Twelve catalogue doors in a row on a stone terrace under a long pergola, in a garden in the sun (a photographed sky, not white): the fins stripe the doors and the stone, and real shadows move as you go. It walks you past every door by itself, there and back; drag or swipe to walk yourself, arrows to step, tap a door to open its page. The door you face is named in the bar under the row. Below it, every door as a card. |
| door | the live site's **size feature**, **H** (round 2) | One door's page: its photograph owns the first screen, the price live beside it. "Your doorway, to the quarter inch": height and width sliders with ± nudges, the common sizes as one-tap picks, the door's options (thickness, back side), the breakdown, and "Send this size on WhatsApp" with the size in feet-inches and inches. Then H, on every door: the door's own leaf with a brass nameplate on it; type the family name and it is engraved as you type (serif or capitals); drag the plate up or down the door; send the picture to the family (phones) or save it (computers). |
| ply | **B** (round 1), made more creative | A still life of six ply offcuts, the owner's thicknesses: 25 (a blockboard), 18, 16, 12, 9 and 6 mm, each built ply by ply. They start as one neat stack and fan open about a corner like a swatch deck so every edge shows its layers, then the stack turns under your cursor (computers) or finger (phones). Each sheet's thickness rides its edge. |
| wpc | **O** (round 4) + **S** (round 5) | A film: four WPC doors (the catalogue's two WPC photographs, alternated) in a long wall across a narrow court, in the monsoon. The rain is blown onto the doors and runs down their faces, the stone is mirror-wet, a lamp burns over each door; the camera tracks along the verandah behind its columns, past the drips off the eave, and settles on one door. "Made to take the rain." Then the WPC doors and sheets. |
| nfc | **M** (round 4) | A film in M's tall white court, its floor two beds of golden rice husk raked into furrows and round heaps like a dry garden, the fins' shadows across them, and at the end of the path a door of the material itself (a flush slab of unfinished NFC, with M's brass pull). M's crane: from above the beds down to eye level between the heaps. "Made from rice husk." Then how NFC is made, in five drawn steps (husk, ground, bound, formed, made), flagged as drafted from what NFC makers publish, and a range with visible `{{placeholders}}`. |

Claude's readings, not decisions (they are the round-7 questions in [`../decisions.md`](../decisions.md)):
- **The whole site in C's look**, not only the home page and the categories the owner named.
- **"The size feature from the very first website"** is read as the live site's configurator (sliders to the
  quarter inch, ± nudges, common sizes, stock-board steps), the same `calcPrice` the live site quotes with. The
  frame and hardware options it also offers are left off the prototype page to keep it to the door.
- **"A better background"** for J is a garden in the sun, under a pergola, so the fins still stripe the doors.
- **NFC is rice husk.** Patidar's own NFC was never described to us; the page follows what the best-known Indian
  maker publishes (see "Research facts" in the decisions log) and says so on the page.

Which doors: twelve of the seventeen photographed doors are in the doors row and carry the nameplate. Two are
left out because their photographs carry a third-party watermark (`veneer-designer-door`, `laminate-designer-door`,
the `room-03`/`room-20` photos) and three because their cut-out is not one leaf (`laminate-cng-door`,
`veneer-cng-door`, `wpc-digital-veneer-door`). All seventeen still have their page; the watermarked two show a
drawn stand-in, "Photo to come", in place of the photograph. The client's test rows (`sdfsdfa`, `test`, `trial`) are
hidden.

How they were made:
- **Ply** (`plystack.py`): 36 frames of the fan opening and 49 of the camera turning round the open fan, from the
  same rig (frame 24 of the orbit is the fan's last frame, so one runs into the other), plus `hotspots.json`, every
  sheet's label anchor in every frame, so the labels ride the render. 2.2 MB of frames on computers, 1.2 MB on
  phones (800 × 1000, zoomed 1.35× on the page so the labels have room).
- **WPC and NFC** (`wpcrain.py`, `husk.py`): round 5's films, made the same way: 144 frames on computers
  (1600 × 900, 6 s) and 120 on phones (900 × 1600, 5 s), motion blur and depth of field, then round 5's grade and
  encode. WPC is 5.1 / 3.5 MB (computers / phones), NFC 3.5 / 3.2 MB. Every film's frame count was checked with
  `ffprobe -count_frames`.
- **The nameplate** (`plate.py`): the brass plate alone, square on to an orthographic camera on a transparent
  ground, twice (plain, and its face as black enamel, which is where the letters are cut), so it composites flat
  onto any door's square-on leaf cut-out. The engraving is H's own code (`r2/h/engrave.ts`).
- **Home and doors are live 3D** (three.js), as K and J were: both put the catalogue's own door photographs on 3D
  slabs, so they change when the catalogue changes. The garden is Poly Haven's `pretoria_gardens` (CC0) as a
  grounded sky and the light it casts: 2k on phones (0.4 MB), 4k on computers (1.9 MB).

What went wrong first, so it isn't tried again:
- **NFC's husk beds read as flat yellow mats.** Husk heaps raked round like a dry garden read as husk.
- **The doors page's title over the live row** was unreadable on computers (the stripes and the doors behind it),
  so the words sit in a band above the row, and the row fills the rest of the first screen with the door's name
  above the fold.
- **On the bright NFC film the sub-line vanished into the husk**, so computers get round 5's soft light wash on the
  left of the frame.
- **On phones the ply labels overlapped** at the stack's thin end; they alternate between two leads, and
  "Blockboard" goes on a second line.
- **A global `button { color: inherit }`** made "Play again" and "Save the picture" invisible on their grounds;
  buttons keep their own colours.
- **The leaf photographs are 960 px web copies**, so close up on the nameplate the door is soft. Finished, the
  plate wants the full-size originals.

### The home page's second ending (26 Dec 2026) · kept at `?variant=home-ways`

The owner liked neither the yellow nor the split, and asked for an animation that goes on into the site. K is
unchanged up to the lineup. Then the gaps between the doors close, inner ones first, and frames slide out from behind
them until they stand as one wall ("No middleman between the log and your door."); the five in the middle swing inward
one after another, each onto one of the site's own pages, moving: the log being sawn, a teak door in the garden, the
ply fanning open, WPC in the rain, the husk court ("Five things, one roof."). A doorway takes you through it to its
page. The studio floor then runs on into the list of categories. No accent colour: ink does the yellow's jobs.

- Computers: six screens of scroll drive it, both ways. Phones: it plays once (about 19 s), walks along the five
  doorways as they open, and keeps strolling there and back. Reduced motion: the five doors open, still, no video.
- Code: `r6/Home.tsx`, `r6/ways.ts`. The five views are **one** looping film, side by side (`films/r6/ways-*`: 1.7 MB
  on computers, 0.7 MB on phones), so a phone decodes one video, not five. Made by `tools/render/r6/doorways.sh` from
  the pages' own footage; the garden is filmed from the live doors page by `garden.mjs`.
- **What went wrong first:** a pale passage behind each door with the picture on its back wall read as a poster in a
  box. Now the whole opening is the view, standing well behind the wall, so it slides past the frame as you move.
- Checked at 1920, 1440 and 1280 wide and on 390 and 360 px phones: no errors; clicking a doorway opens its page and
  Back returns to a working home page; scrolling back up shuts the doors. Not yet seen on a real phone.
- Files: `home2-{desk,phone}-N-<moment>.webp`.

Verdict (26 Dec 2026): "I like the new animation which you just made", but "we will have to make sure that it looks as
good as it does on this pc but on a mobile", and "I don't like the current animations inside the five doors ... They look
too messy". Kept at `?variant=home-ways` (`r6/HomeWays.tsx`, `r6/ways1.ts`).

### The home page, third version: five rooms, and phones first (26 Dec 2026)

The animation stays. Two things changed.

**What is behind the doors.** The first five views were cut from five unrelated films: five lights, five camera
angles, five kinds of movement, most of them cropped. Now they are one set, rendered for the doorways: the same bare
room, the same slant of sun, the same line where floor meets wall, one locked camera, and one thing in each. Each
does one slow move as its door opens (2.8 s) and then rests, so five open doors come to a stop as one picture; the
rain alone goes on. Five wall colours, none of them the yellow, brown or cream the owner has turned down.

| Room | Wall | What happens |
|---|---|---|
| Timbers | forest green | A log, upright, opens like a pair of doors: bark outside, matched teak grain inside |
| Doors | terracotta | A plain modern door turns round, and its other side is a carved one |
| Ply | sea green | A stack of six offcuts, 25, 18, 16, 12, 9 and 6 mm, rises apart in the air |
| WPC | charcoal | A WPC door stands in water while it rains, rings spreading round it |
| NFC | plum | A board rises out of a heap of rice husk |

The owner asked for "a stagnant image or a small vid or animation ... or just show them all", so all three are there:

| | `?variant=` | Behind the doors | Weight |
|---|---|---|---|
| **films** (Claude's pick) | `home` | the rooms, moving as above | 1.6 MB for all five, each fetched one doorway ahead |
| pictures | `home-still` | the picture each film rests on | 160 KB for all five |
| drawings | `home-drawn` | the category's line drawing from the list below, drawing itself in white on the same five colours | nothing to load |

**Phones.** The old phone version was a window two thirds of the screen high under the headline, showing at most
three doors. Now the hero is the whole screen, with a camera of its own: words in one place at the top, doors under
them. The door stands alone, comes close over its top corner (where its thickness shows), and the other six rise
behind it, all seven in view one behind another like a team photograph; they spread out and step forward into the
wall; and each doorway in turn stands nearly as tall as the screen, since a door has a phone's shape. It still plays
by itself, never on the scroll (decisions, round 1 Q11). At the doorways a sideways swipe takes over, one doorway a
swipe; a tap goes through; five marks under the doorway say where you are.

- Made lighter for phones: nothing is drawn when nothing moves, shadows are redrawn only when a door moves, only the
  room you are at (and the next) plays its film, and a phone that cannot keep up gets fewer pixels, not fewer frames.
- Computers: the same choreography as before. Each leaf now swings to suit where you stand, so all five rooms show
  equally (the two on the left used to hide a third of theirs).
- A film that may not play (a phone saving its battery) or is late gives way to its resting picture after 2.6 s, so no
  door is left open on a closed log.
- Code: `r6/Home.tsx`, `r6/ways.ts` (a doorway), `r6/rooms.ts` (what is in it). Renders: `tools/render/r6/rooms.py`,
  encoded by `rooms.sh`; 640 x 1216, one set for computers and phones; frames are not kept.
- A phone on its side: the words stand beside the door, and all five doorways fit across at once.
- Fixed on the way: each room flashed black for a frame or two as its film took over from its first picture (found by
  searching a recording of the whole hero for black; none since).
- Checked in desktop Chrome, imitating phones: 390 x 844, 390 x 760, 390 x 664, 360 x 640, 360 x 560, 412 x 915,
  768 x 1024 and 844 x 390, and computers at 1920, 1440 and 1280 wide. No errors. Swipe, tap, up-and-down scrolling,
  "Play again", Back, scrolling back up, reduced motion and refused autoplay all work. With the processor slowed six
  times, 7 frames of 1,996 took longer than 34 ms over the whole hero; the graphics chip was still this computer's.
- **Not yet seen on a real phone.** `npm run reboot:phone` prints an address for a phone on the same Wi-Fi.
- Files: `home3-{desk,phone}-N-<moment>.webp`.

### The typefaces: five to choose from (26 Dec 2026) · awaiting the owner's choice

The owner on Unbounded and DM Mono: "I hate it, it's not good at all, do proper research and find a few that would fit
our site perfectly and show me a few examples."

**How to look.** `?variant=type` sets the same words in all five: on a phone you swipe sideways and only the letters
change, on a computer they stand side by side. Under each is a link to the whole home page set in it. On every round 6
page the bar's **Aa** button (or the `T` key) goes to the next one; `&type=<name>` in an address picks one, and the
choice is remembered.

**How they were chosen.** About sixty sites of door makers, timber merchants and furniture makers. The big door and
board firms use one plain, neutral sans for everything. The wood brands whose sites look most carefully made (Dinesen,
Accoya, Hakwood, Thos. Moser, Plank Hardware, Deuren, Simpson) pair a serif headline with a plain sans for reading. None
uses extra-wide letters. From that, and from what this site has to say, six tests:

1. A headline that stands tall in a phone's width. "Made to measure." on one line of a 390 px phone: Unbounded's
   capitals would be 21 px high, Libre Caslon Condensed's are 39. A narrow letter also has a door's shape.
2. Good capitals: two of the five names, WPC and NFC, are nothing else.
3. Clear figures with ₹ ′ ″ × and ¼, because sizes and prices are the content.
4. At ease beside the logo, whose own line is set in tall, narrow capitals.
5. Free to use and to host ourselves.
6. Not on every other site already.

| | `&type=` | Headlines | Reading | For it | Against it |
|---|---|---|---|---|---|
| 1 | `caslon` (**Claude's pick**) | Libre Caslon Condensed | Libre Franklin | Warm, sure of itself, tall. New on Google Fonts (September 2026), so hardly seen yet | A traditional voice |
| 2 | `gambarino` | Gambarino | General Sans | The most elegant: sharp and light. Both from the Indian Type Foundry | One weight, and thin: quiet on a bright phone outdoors |
| 3 | `gloock` | Gloock | Hanken Grotesk | Dramatic thick and thin; the owner liked it in round 1 | Wider, so its headlines are the smallest |
| 4 | `gothic` | Special Gothic Condensed One, in capitals | Special Gothic | Closest to the logo; the tallest; reads across a room | The least warm |
| 5 | `faculty` | Faculty Glyphic | Familjen Grotesk | Calm and modern; strokes that widen at the ends, as if cut with a chisel | The softest headline |

None of them has Kannada or Hindi letters (nor did any typeface before them here). When those come, each needs a partner,
such as Anek. Tried and dropped on the way: Sofia Sans, Anek and Zodiak.

- Small labels went from spaced typewriter capitals to plain words, and the menu lost its 01 to 05.
- Fonts come from Google Fonts and Fontshare while we choose. The chosen pair gets hosted by us, like the live site's.
- Code: `r6/type.ts` (the five), `r6/type.css` (how each is set), `r6/Types.tsx` (the side-by-side page). The versions
  already judged (`home-ways`, `home-saw`) stay in Unbounded.
- **What went wrong first:** asked for two families at once, Fontshare answers with the first alone, so General Sans was
  silently Libre Franklin; it is one family a request now. ′ and ″ came from the phone's own fonts in four of the five;
  every list now ends in Libre Franklin, which has them. Both were found by asking Chrome which font file drew each letter.
- Files: `type-desk.webp`, `type-phone-N-<name>.webp`.

### The home page below the doors (26 Dec 2026) · awaiting the owner's verdict

"While you are at it, finish the rest of the home page." In the order a visitor asks: what do you sell, who makes it, what
would it look like at mine, how does it work and what do I pay, where are you. One true fact a screen.

| Part | What you see |
|---|---|
| **Five things, one roof.** | The five as plain bold rows, each with the line drawing that draws itself. Lighter than before: hairlines, no numbers. |
| **From the log to your door.** | A film: one shot, 12 seconds, no cuts. A teak log lies in front of an empty doorway. It opens into slabs, laths go between them and a day of sun passes over (that is seasoning); what is not the door falls away, five boards stand up, close into one door and take their polish, and the door goes back into the doorway and shuts. Under it the five steps in words; the one being shown is lit, and a tap on any of them goes there. |
| **The door makes the room.** | One sunlit room with one doorway, and any of the catalogue's twelve clean doors standing in it, lit by that room's own sun. Swipe the door itself to change it, or use the arrows or the row of small doors. Its name and price, "See this door", and "Try it in your doorway", which opens the live site's try-at-home. |
| **How it goes.** | Five moments and what you pay at each: nothing, nothing, nothing, half, the rest. |
| **Come and open one.** | The visit, which is what the site is for: opposite IKEA and Nagasandra metro station, whether the shop is open right now (in its own time, not the phone's), Directions, Call, WhatsApp, a line for architects and contractors, and a map drawn from OpenStreetMap with a small black door standing on the shop. |
| **Footer** | The five again, large; the logo and "Three generations of timber."; phone, WhatsApp, email, address, hours, questions, policies. |

Every sentence is one of the owner's confirmed facts (`PRODUCT.md`, "Confirmed sales flow"; decisions, round 1 Q9;
`src/config.ts`) or the catalogue's own words, with two still to confirm: that changing your mind before work starts costs
nothing (the live site's policy page says so, `PRODUCT.md` says the terms were never confirmed) and that NFC is made from
rice husk. Nothing is claimed about awards, years, numbers of customers or reviews.

- **Phones first:** each part has its own phone layout. Nothing follows the scroll: the film starts by itself when it is
  mostly on screen, plays once and stays on the hung door, with "Play again". It and the room's pictures are fetched only
  one screen ahead, so a visitor who never gets there does not pay for them.
- **Weights:** the film is 1.8 MB on phones (900 x 1200) and 1.5 MB on computers (1600 x 900); the room is 17 KB on
  phones and 30 KB on computers, without its doors; the map 12 KB as sent.
- **A phone on its side and tablets** get the wide film and room. The words go on the picture only in a window at least
  560 px high.
- **Without 3D** (an old phone, or a browser with it switched off) the hero is now a still picture of its first moment, and
  the five are the list. It used to be a blank page.
- Code: `r6/Making.tsx` (the film), `r6/Room.tsx`, `r6/Below.tsx` (how it goes, the visit, the footer), `r6/home.css`,
  `r6/place.ts` (the map, generated by `tools/map/nagasandra.py`). Renders: `tools/render/r6/making.py` + `making.sh`
  (360 pictures a film, not kept), `doorroom.py` + `doorroom_light.py`.
- **What went wrong first:** the shop's name and the station's ran into each other on the map on small phones; taller
  letters touched the doorways' frames, so their distance now follows the letters; in low laptop windows the line under
  the headline ran across the door.
- **Render one film at a time.** Two of these renders, one of Pallet Euro's and four 3D pages at once hung the graphics
  card on 26 December at 13:55, for four minutes. (Pallet Euro's film then went on by itself, and all 150 pictures are whole.)
- **On a slow connection the hero played without its doors:** the headline faded and the captions ran over an empty studio
  until the pictures came. Now the headline waits for the doors, and a door that fails to load brings the still picture.
- **The six other doors stuttered as they rose,** because the graphics card was handed their pictures at that very moment.
  They now go over one by one while the first door stands alone (`toCard` in `Home.tsx`).
- **A film's first and last pictures are cut out of the film itself.** Made from the renders, they differed from it by up to
  four levels of 255, which a large flat wall can show as a flicker when the film takes over.

Known and left for later:
- **Not seen on a real phone yet.** `npm run reboot:phone` prints an address for a phone on the same Wi-Fi.
- **The shop's exact spot on the map is read off its address.** The owner has to confirm it (`SHOP` in
  `tools/map/nagasandra.py`). The Directions button uses the shop's own Google Maps link, so that one is right.
- There is no photograph of the real shop, yard or factory anywhere on the page, because there is none yet.
- "Try it in your doorway" leads to the live site, still in its old look.
- `Doors.tsx` and the kept older versions (`home-saw`, `home-ways`, rounds 1 to 3) are still blank without 3D.
- One door's page draws its nameplate picture's small print in the old typefaces and yellow (`Door.tsx`), and on computers
  the timbers headline runs across the hook that holds the log. Both wait for the typeface, and for the yellow's removal.

Checked in desktop Chrome, imitating phones:
- Below the hero, in Libre Caslon Condensed: phones at 360 x 640, 390 x 664, 390 x 844 and 412 x 915, on their side at
  844 x 390 and 932 x 430, a tablet at 768 x 1024, computers at six sizes from 1024 x 768 to 1920 x 1080. The other four
  typefaces at 390 x 844 and 360 x 640. Nothing cut off, overlapping, running off the side or too small to tap.
- 28 checks of what it does, all pass: the film is not fetched until near, plays by itself, its steps follow, rests off
  screen, plays again; the room changes door by swipe, arrows and small doors and leaves up-and-down scrolling alone;
  every link goes where it says; refused autoplay and reduced motion get the picture and a button.
- With the keyboard alone: every control is reachable with a visible ring, and left and right change the door in the room.
- Every text below the hero has at least 4.5 to 1 contrast with what it stands on.
- Every letter, figure and sign is drawn by the chosen typefaces, never by the phone's own.
- The hero: on computers at 1366 x 650, 1440 x 900 and 1920 x 1080; on a phone the films to the end, "Play again", swiping,
  tapping through and Back, reduced motion, doors that arrive five seconds late and a door that never arrives. Its lines
  break into two even lines in all five typefaces at 360, 390 and 430 px.
- Smoothness, as a phone with its processor slowed six times: the lower half has 3 frames over 34 ms in a full scroll down
  and up, and the film drops none. The hero has 8 in 25 seconds, none over 40 ms, with another project's render on
  the same graphics card. (Before the fix above: 5 to 12, up to 107 ms, with the card to itself.)
- The other six pages in the new letters, on a phone (Caslon and Special Gothic) and a computer (Caslon): no errors.
- `tsc` and `oxlint` clean.

Files: `home4-{desk,phone}-N-<part>.webp`.

The sawn home page (first version): the saw cuts along the gap between the middle door of the lineup and the one to its right (projected from
the 3D scene each frame), the frame is copied into two halves, and the halves slide off to show the yellow under
them. On computers it is scrubbed by the scroll's last 16%, so scrolling back up closes it again.

Checked:
- All seven pages, computer (1440 × 900) and phone (390 × 844): no console errors, page errors or failed requests.
- Driven in Chrome (30 checks, all pass): the doors arrows change the door, a drag walks the row, a tap opens that
  door's page; on the door page a common size changes the price, six nudges move a quarter inch each, the WhatsApp
  message carries the door, the size in feet-inches and inches, the options and the price, and the breakdown sums
  to the price; the nameplate engraves the typed name and drags along the door; every target on the door page is
  at least 44 px on a phone; the menu opens and Escape closes it.
- Reduced motion: home and timbers show the yellow message as a block, the films show their last frame, the ply
  shows the open stack still, and no page has a long scroll.
- `tsc` and `oxlint` clean. The prototype is not a build input (`vite.config.ts` builds `index.html` only), so the
  live site's build is unchanged.

Files: `<page>-{desk,phone}-N-<moment>.webp` (the start, the moments that matter, the list under it).

## Round 5 · filmed, and something happens (25 Nov 2026) · verdict: one piece from each round, each given a page (round 6)

Folder: `round-5/`. Live at **`/reboot/?variant=Q|R|S|T`** (`npm run reboot` opens it; rounds 1 to 4 stay at
`A-P`). Code: `src/reboot/r5/` (round 4's player, reused); renders `tools/render/r5/`; films `reboot/films/r5/`;
frames `reboot/frames/r5/` (gitignored). The brief, from round 4's verdict: "getting better", another round "for
the same"; the owner could not say what was still short, so this round works from Claude's own reading of round 4:

- **They were filmed like architecture renders, not like films.** A camera glided on rails, everything sharp,
  nothing in the foreground, clean digital frames. So every round-5 film is shot as a crew would: a keyframed
  camera with real motion blur (Cycles, a 0.45 shutter), focus that pulls from near to far, foreground that passes
  the lens out of focus, and a grade at the encode (a little bloom on the highlights, a vignette, film grain).
- **Nothing happened in them.** An Apple hero film has a moment. So the door opens and the camera goes through
  it (R), the rain falls (S), the camera drops out of the sky (T).
- **The places were empty white boxes.** So three films go *inside* round 4's pivot door, into a courtyard house:
  a verandah on teak columns round an open court (an aangan), a brass urli of water and marigolds on a stone
  plinth in the middle, a tree in one corner, and rooms behind doors on three sides (catalogue photographs).

| | Film | What you see |
|---|---|---|
| Q | **Arrival, filmed** | Round 4's M, the owner's favourite direction, shot as a film: it opens on leaves out of focus right in front of the lens, the focus pulls to the pivot door at the end of the striped court, and the camera pushes slowly in past the plant. "Make an entrance." |
| R | **Come in** | The same court in its morning sun. The camera walks up it; the 3.3 m pivot door swings open on its pivot as it comes; and the camera goes on through the doorway into the courtyard: the urli of marigolds in the sun, teak columns, the tree, a carved door across the court on the axis, more doors either side. "Come in." |
| S | **Monsoon** | The courtyard in the rain on a silver afternoon: rain falling straight into the open court, the stone wet and dark, the urli stirred, warm lamps washing the doors in the dry verandah. The camera tracks along the verandah behind its columns, which pass in front of it, and settles on the carved door. "Come in from the rain." |
| T | **Courtyard** | It opens straight down on the courtyard from above the roofs (the urli a circle in the middle of the square, the tree's crown in the corner), then cranes down into it and tilts up as it comes, landing low beside the urli: marigolds soft in front, the carved door sharp across the court. "A door for every room." |

What went wrong first, so it isn't tried again:
- **A haze for visible sun shafts** (Q's first idea): a thin volume over the court greyed the whole picture, and
  the beams only showed when looking into the sun, with the door in shadow. Dropped.
- **R's first version had the sun low behind the house**, so it would pour through the door as it opened: the
  beam was faint, it landed metres from the door, and the whole court sat in a flat beige shade. Replaced by the
  bright morning and the walk through the door.
- **S was first the outer court in rain** with particle drops: grey, flat, the rain invisible (a raindrop is under
  a pixel wide). The rain that works is a field of thin streaks falling as one object, lengthened by the motion
  blur and lit against the dark verandah.
- **Marigolds**: bumpy spheres read as oranges, then as biscuits; each head is now built petal by petal, eight
  rings of them. Bright saturated orange shifts to salmon under the AgX view, so the petal colours are set deeper
  than they look.
- **The urli's water** was a black mirror (round 4's rill material); it is clear water now, so the brass shows
  through it.
- **The grade turned magenta** when ffmpeg blended in YUV; it blends in RGB (`format=gbrp`) first.

Rendering: 144 frames (computers, 1600 × 900) and 120 (phones, 900 × 1600) per film at 128 samples with motion
blur and depth of field, then graded and encoded by ffmpeg (H.264, crf 21, `+faststart`; the posters are the first
and last graded frames). The grade:
`format=gbrp,split[a][b];[b]curves=all='0/0 0.75/0 1/1',gblur=sigma=22[g];[a][g]blend=all_mode=screen:all_opacity=0.28,vignette=angle=PI/7,noise=alls=4:allf=t`.
New CC0 models for the courtyard: `island_tree_02`, `shrub_02`, `shrub_04`, `planter_pot_clay` (Poly Haven); the
urli, the plinth, the marigolds and the rain are built in the scripts. About 25 to 40 minutes per film and size on
this machine (R and T, with the tree, are the slowest). The eight films are 26 MB together (round 4's were 14 MB):
grain and rain cost bitrate, and S is the largest at 4.8 MB on computers. The stills they are encoded from
(`reboot/frames/r5/`, 95 MB) are gitignored.

**A render can stop early without an error.** Q's computer render quit at frame 110 of 144 with nothing in the
log, and the film was encoded from what was there (4.6 s, not 6). The missing frames were rendered again
(`--frames 110-143`) and the film re-encoded; every film was then checked for its full count with `ffprobe
-count_frames` (144 on computers, 120 on phones). Check the count before judging a film's ending.

The page is round 4's, with one fix (`src/reboot/r5/r5.css`): on the bright films the sub-line in grey vanished
into the sunlit wall behind it, so it is in full ink, and on computers the left of the frame carries a soft light
wash (the light film's version of round 4's dark scrim). S is the one dark film (white words, the dark scrim).

Checked:
- Switching: `/reboot/` opens Q; the arrows cycle Q → R → S → T; the round label reaches rounds 1 to 4; old links
  (`?variant=B`, `?round=1`) still open what they opened. No page errors on any of the four, computer or phone.
- All eight films autoplay muted and inline in Chrome, run their full length (6 s on computers, 5 s on phones) and
  hold the last frame with "Play again". Reduced motion: the last frame, still, no running animation.
- Phones (390 × 844): the words in a band above the film, light for Q, R and T, dark for S.
- `tsc` and `oxlint` clean.

Files: `Q-{desk,phone}-*`, `R-*`, `S-*`, `T-*` (the start, the moments that matter, the end).

## Round 4 · four cinematic films that play by themselves (24 Nov 2026) · verdict: getting better; another round

Folder: `round-4/`. Live at **`/reboot/?variant=M|N|O|P`** (`npm run reboot` opens it). Code: `src/reboot/r4/`;
renders `tools/render/r4/`; films `reboot/films/r4/` (MP4, H.264, 24 fps, 6 s on computers, 5 s on phones, plus a
first and last frame for the poster), frames `reboot/frames/r4/`. The brief, from round 3's verdict: "Arrival" was
"really nice" but not there yet; push it on all four counts (more photoreal detail, a more cinematic camera,
grander architecture, a better page around it), explore every direction "and more", Blender only ("much more
premium and real"), and **the film plays by itself**, like an Apple hero video, the same on computers and phones.

| | Film | What you see |
|---|---|---|
| M | **Arrival II** | Round 3's court made grander: six metres tall, deeper fins and bolder stripes, a 3.3 m teak pivot door in a teak-lined portal beside a warmly lit frosted panel, a still rill along the path mirroring the striped walls, bigger plants. The camera starts high at the court's mouth, cranes down to eye level and glides in to the door. "The first thing they see." |
| N | **Nightfall** | The whole house at blue hour: a modern white house with its upper floor cantilevered over the entrance, the living room glowing through floor-to-ceiling glass, a stone wall grazed by uplights, the door lit under the overhang, lawn and slab path. A slow arc from the street that settles on the door. "Coming home." |
| O | **The hall** | Inside: a bright double-height hall, four catalogue doors in slim teak frames along one wall, a teak bench, plants; morning sun through a glass wall lays the mullions' lines across the doors. The camera tracks slowly along them. "Every door in the house." |
| P | **Late light** | A calm living room in the late afternoon: white walls, herringbone oak, a sofa, a lounge chair, a round table; the window's light falls in long shapes across the wall and a teak door. A slow push across the room. "At home in the light." |

The page: the film edge to edge; the headline arrives a beat after it starts; it plays once and holds its last
frame, with a quiet "Play again". On phones the words sit in a band above the film (over it they landed on the
door by the last frame). Reduced motion: the last frame, still.

What went wrong first, so it isn't tried again: a sandstone wall read as cheap brick, a light-well canopy put the
whole court in shadow, and a pool read as flat blue tiles (M's first build); the dusk sky HDRI at strength read as
hazy daylight, so N's sky is a drawn blue-hour gradient; glass blocks the sun when caustics are off, so every
window lets light rays through while the camera still sees glass; golden hour turned the whole living room brown,
so P is gentler late-afternoon light on white walls.

Rendering: 144 frames (computers, 1600 × 900) and 120 (phones, 900 × 1600) per film at 128 samples, about 10 to
15 s a frame, encoded with ffmpeg (H.264, crf 21, `+faststart`): 14 MB for all eight films. M was rendered twice
(its frosted sidelight first read blue: the glow sat inside the wall behind it). The stills the films are encoded
from (`reboot/frames/r4/`, 83 MB) are gitignored.

Checked:
- Switching: `/reboot/` opens M; the arrows cycle M → N → O → P; the round label reaches rounds 1 to 3; old links
  still open what they opened. No page errors on any of the four, computer or phone.
- The films autoplay muted and inline in Chrome on a computer and on a phone, play once (6 s), hold the last frame
  and offer "Play again". Reduced motion: the last frame, still, no animation.
- Phones (390 × 844): the words in a band above the film. On computers, the dark film (N) shades the left of the
  frame under the words, because the camera's arc brings the lit living room behind them.
- `tsc` and `oxlint` clean.

Files: `M-{desk,phone}-*`, `N-*`, `O-*`, `P-*` (start, the middle of the move, the end).

## Round 3 · four calm, photoreal heroes (23 Nov 2026) · verdict: better; Arrival really nice

Folder: `round-3/`. Live at **`/reboot/?variant=I|J|K|L`** (`npm run reboot` opens it; the round label in the bar
reaches rounds 1 and 2, kept as judged). Code: `src/reboot/r3/`; renders `tools/render/r3/`; frames
`reboot/frames/r3/`. The brief, from the owner's diagnosis of round 2: **no tricks or jokes; G's calm premium look
and its realistic room and light; an Apple-style wow at first sight with smooth cinematic motion; live 3D in one
or two, to compare with Blender renders.** So all four share G's look (warm white, Gloock, Hanken Grotesk, ink),
every scene is daylight and white, and the door faces are the catalogue's photographs throughout.

| | Concept | What happens | Phones | Made with |
|---|---|---|---|---|
| I | **Arrival** | A white entrance court in morning sun: the pergola's fins lay diagonal stripes across the walls, the pale floor and the door; plants in low planters; a teak main door in a teak-lined portal at the back. The camera glides from the drive, through the opening, up the steps, to the door. "The first thing they see." | Plays once by itself, then "Play again" | Blender film, 96 frames (60 on phones); computers: the scroll drives it |
| J | **Pavilion** | Twelve catalogue doors on low plinths along the aisle of an open white pavilion; a real-time sun through its fins stripes the floor and the doors; the camera drifts down the aisle and back by itself. The door you face is named; a tap opens its page. "Doors, in daylight." | Drag sideways to look around | **Live 3D** (three.js): photographs on 3D slabs, real-time shadows |
| K | **Object** | One door presented like an Apple product in a white studio: it turns from three-quarters to face you, the camera comes close to show its edge, then six more rise beside it into a lineup. "Made to measure." | Plays once by itself (9.5 s), then "Play again" | **Live 3D** (three.js); computers: the scroll drives it |
| L | **One room** | A calm room in morning sun (white walls, oak floor, an armchair, a side table, a plant); the camera pushes in and drifts back, very slowly, all the time. The door in the room changes every few seconds, a crossfade in the room's own light, or pick one from the row along the bottom. "The door makes the room." | The same | Blender plate (48 frames, blended so the push is smooth) + the photo warped into the render's blank door and lit by it (G's method) |

How they are made:
- Photorealism came from real CC0 assets this round (`tools/render/assets/README.md`): scanned plants and
  furniture, plaster, concrete and oak scans, Blender's physical sky, and `tools/render/r3/kit3.py` (scan
  materials in real metres, glTF models, a door whose face is a catalogue photograph and whose edges are wood).
- I was first lit as a stone court at blue hour (`r3/dusk.py`): it read dark, orange and brown, the palette the
  owner hates, so it moved to white plaster in morning sun. A photographer's white balance is imitated by lighting
  the court with a warm neutral while the camera still sees the blue sky.
- J and K share `doors3d.ts`: AgX tone mapping, soft shadows, studio reflections, contact shadows, and the door
  slab built from the photo. three.js loads only inside this dev-only page.

Rendering: I's film 96 + 60 frames at 128 samples, about 12 s a frame; L's room 48 plates + face masks per device
at 160 samples. Both were rendered twice: I first with grey plaster (the scan's own colour reads as concrete), then
with clean white walls and a pale microcement floor; L first with a black lever of its own, which sat on top of
every photograph's handle, then without. Frames in `reboot/frames/r3/`: 9.7 MB.

Checked:
- Switching: `/reboot/` opens I; the arrows cycle I → J → K → L; the round label reaches rounds 1 and 2; old links
  still open what they opened. No page errors on any of the four, computer or phone.
- Reduced motion: nothing animates; I shows its last frame and K its lineup, and neither keeps its scroll track.
- Phones (390 × 844): titles above the pictures (over them they could not be read); I and K play once by
  themselves and offer "Play again"; J drags to look; L's thumbnails are 44 × 88 px targets.
- `tsc` and `oxlint` clean; a production build contains nothing from the prototype (three.js stays out of it).

Files: `I-{desk,phone}-*` (start, in the court, at the door), `J-{desk,phone}-*`, `K-{desk,phone}-*` (start,
front, the edge, the lineup), `L-{desk,phone}-*` (a door, the next door, one picked).

## Round 2 · four more hero concepts (23 Nov 2026) · verdict: all bad, G the least

Folder: `round-2/`. Live at **`/reboot/?variant=E|F|G|H`** (`npm run reboot` opens it; the arrow keys and the
bottom bar switch within the round, the "Round 2" label jumps to round 1, which is kept exactly as judged). Code:
`src/reboot/r2/`; renders `tools/render/r2/`, frames `reboot/frames/r2/`. The brief for this round: round 1 was
"good enough, but none of them are up to the mark of being a hero page", so four new ideas, "more unique and
cool", none of them a scrubbed film of one object again, and none of them anything Pallet Euro has done (its
rounds 4 to 7 used the cursor carrying the sun, moving dappled shade and a slab carved away to reveal the object,
so those were dropped here). Every look is one the owner liked in round 1, recombined. Each idea is a different
gesture: tap, scroll, tap/swipe, type.

| | Concept | True thing it shows | What happens | Phones | Look |
|---|---|---|---|---|---|
| E | **Knock** (wild) | The four things sold, one confirmed fact each: door leaves pressed and finished in Patidar's own factory; logs bought whole, sawn in its own yard and seasoned against warping; everything made to measure; WPC doors don't swell | The screen is a teak door, close. "Knock." You tap it: a knock sounds, a ring runs out through the grain from your knuckle (stretched along the grain, as sound travels in wood) and the picture shudders. Every knock after the first carries the next material in on its ring: a teak log end on, a stack of plywood, a WPC door. The fifth brings the door back: "You can't knock on a website. Come and knock on the real ones." | The same: it is a tap. The words go dark on the pale ply and WPC | Lilac, violet; Syne + Instrument Sans + Geist Mono (D's) |
| F | **Actual size** (wild, deadpan) | Everything is made to measure; a door is eight feet of wood, and a phone shows a sliver of it | "This is a door at actual size." An eight-foot teak door laid down the page in the screen's own millimetres: scrolling down it takes as long as a door is tall (about 15 phone screens). A yellow tape runs down the edge (inches, feet in red), deadpan captions sit at their real heights ("The handle, at actual size. It's wider than your screen."), a small map shows where on the door you are. Ends: "That was one door." | Nothing moves by itself: it is a tall picture and plain scrolling. Browsers don't say how big a pixel is, so the scale is guessed per kind of device and "Not actual size?" matches a bank card | White, safety yellow; Unbounded + DM Mono (C's) |
| G | **Next door** (premium, the range) | The doors themselves, which round 1 never showed | Twelve catalogue doors lean in a stack against a pale wall, fanned. Tap and the front one is pulled forward and laid down out of the picture (a soft thump); the stack settles and the next door stands in front, its name linking to its page. Swipe right brings one back | Tap or swipe; it pulls one door by itself once, as a hint; the words sit above the stack | White room, vermilion (B's colour); Gloock + Hanken Grotesk (A's type) |
| H | **Your name here** (premium, personal) | Everything is made to measure, so each door is made for one doorway | A teak main door at eye level with a brass nameplate. Type your family's name and it is engraved into the plate as you type (black enamel letters, their cut edges lit by the render's own light; serif or capitals); then "Send it to the family" shares the picture, with the store's name and landmark on it, through WhatsApp | The picture above the field; focusing the field brings the plate into view above the keyboard | White, oxblood; Gloock + Instrument Sans (A's colour) |

How they are made:
- **E** (`knock.py`, four stills per device): the page draws them in WebGL and adds only the ring and the change
  of material (`ripple.ts`). The knocks are **synthesised** (`knockAudio.ts`: a knuckle's noise ringing each
  material's resonances, in a small room), checked as spectrograms and levels, not by ear. The final site should
  use recordings of the store's own doors, a phone and ten minutes. Sound is silent until the first tap and has an
  off switch.
- **F** (`actual.py`): an orthographic, square-on render in 200 mm bands at 12 px/mm (phones) and 7 px/mm
  (computers), from the 8K teak scan, so the grain holds up at 1:1. The tape, captions and map are page elements.
- **G** (`flip.py`, 36 frames per device): the doors' faces are rendered blank white, with a face mask and each
  face's corners per frame. The page warps a catalogue photograph into each face and multiplies it by the
  render's light (`stackGl.ts`), so the photos carry the window, the shadows and the falling door's shade. The
  products stay photographs (round 1 Q8), and when the real photos arrive the hero has them with no re-render. The
  12 used are the leaf cut-outs that are clean and door-shaped (three carry someone else's watermark or are a
  group shot, two are not one door); **all are still the placeholders found online**.
- **H** (`nameplate.py`): the door twice from the same camera, the plate brushed brass and the plate as black
  enamel. The page cuts the letters out of the second and draws each letter's lit and shaded wall (`engrave.ts`).
  The name never leaves the device.

Rendering (RX 9060 XT, shared with another project's renders that afternoon): E's eight stills about 45 s each
at 256 samples; H's four about a minute; G's 72 frames 8 to 25 s each at 128 samples, plus two quick flat mask
renders per frame; F's 30 bands 25 to 50 s each. Frames in `reboot/frames/r2/`: 14 MB in all, 12 MB of it F's
true-scale bands (loaded a band at a time as you scroll); E 0.9 MB, G 1.7 MB, H 0.3 MB. Every render path is
now checked: `common.py` refuses to write anywhere but the repo and the temp folder.

Checked:
- Switching: `/reboot/` opens E; the arrows cycle E → F → G → H within round 2; the "Round 2" label opens round 1,
  where the arrows cycle A to D; old links (`?variant=B`) and `?round=1` still open round 1. No page errors.
- Reduced motion: no animation runs on any of the four (E's ring and shudder off, a knock cuts straight to the
  next material; G's door cuts to the next without the fall and never moves by itself); every word is on the page.
- Phones (390 × 844): E's headline fits; on touch a knock fires on a tap, never on the start of a scroll. F's
  first screen has the top of the door in it. G's first screen holds the doors, the headline, the door's name
  and the controls. On H, focusing the name field brings the plate above the keyboard.
- E's knocks rendered offline in Chrome and measured: the energy is in the 300 Hz to 2 kHz "tock" (centroids
  about 340 to 530 Hz, where a phone's speaker can play them), each dies in 100 to 200 ms, ply rings longest,
  WPC is highest and shortest, all within about 4 dB of each other.
- H's picture: on a computer "Save the picture" downloads a 1080 × 1350 JPEG with the name engraved and a strip
  saying "Patidar Doors · Doors made to measure · Opposite IKEA, Nagasandra, Bengaluru"; on a phone it opens the
  share sheet (WhatsApp), falling back to a download.
- G's frames: the face masks are repacked as lossless WebP without Blender's dither
  (`tools/render/r2/pack-masks.mjs`): the whole set went from 72 MB to 1.7 MB.
- `tsc` and `oxlint` clean; a production build contains nothing from the prototype.

Verdict (23 Nov 2026): "all of them are really bad". G was "kinda decent" for its calm premium look and its realistic room and light, still not a hero; the others were gimmicky and not premium or real enough. The owner wants an Apple-style hero: a big cinematic visual and smooth motion, calm, photoreal. Kept at `?variant=E-H`.

Files: `E-{desk,phone}-*` (start, a knock, timber arriving on the ring, ply or WPC, the finale), `F-{desk,phone}-*`
(top, seven feet, the handle, the floor), `G-{desk,phone}-*` (start, pulled forward, the next door),
`H-{desk,phone}-*` (blank plate, a name).

## Round 1 · four hero concepts (23 Nov 2026) · verdict: none is a hero

Folder: `round-1/`. Live on the dev server at **`/reboot/?variant=A|B|C|D`** (`npm run reboot`; the arrow keys
and the bottom bar switch). Code: `src/reboot/` (dev-only entry `reboot/index.html`, not a build input, so
nothing ships with the live site). Every picture is a path-traced Blender render (Cycles, AgX) from
`tools/render/r1/`, with real CC0 material scans (`tools/render/textures/README.md`); frames in
`reboot/frames/r1/`. All four are light, as decided; each tries its own colour and typeface. Two are
premium and bold, two deliberately wild (decisions round 1 Q4). Each hero is followed by the same short
page (the four sections, then "Come and see it" with the confirmed sales flow, address and hours), themed
per variant.

| | Concept | True thing it shows | What happens | Phones | Look |
|---|---|---|---|---|---|
| A | **The weight** (premium) | Solid teak, from logs bought whole and sawn in Patidar's own yard | An 8′ × 4′ solid teak door in a quiet white room. You push it: it lags your hand like a heavy thing, keeps its momentum and slows on its hinges. As it opens, the sunlit courtyard behind throws a slab of light across the floor. It gives a little by itself once, so you know it moves. 37 frames, 0–108°. | Portrait frames; swipe right on the picture (vertical swipes still scroll) | Neutral white, oxblood `#6E1F2A`; Gloock + Hanken Grotesk |
| B | **Four materials, one roof** (premium) | Timber, doors, plywood and WPC are sold under one roof | A still life of one offcut of each, stacked like a sculpture: a rough-sawn teak plank, an 18 mm ply sheet showing its layers, a white WPC board, a door corner sample with its core showing. Moving across it turns it (48 orbit frames); each layer carries a label that rides the render and links to its section, so the hero is the navigation. Turns slowly by itself when idle. | A closer portrait camera; drag to turn; the labels give way to a numbered list of the four sections under the headline (four labels collide at phone width) | White studio, vermilion `#E4572E`; Schibsted Grotesk + JetBrains Mono |
| C | **The first cut** (wild) | Logs are bought whole and sawn in Patidar's own yard | A teak log end-on (a photographed log end). A band-saw blade runs its length toward you in a spray of sawdust, comes out through the near face and splits the rings; the halves fall open like a book (bookmatched grain). Then the page itself is sawn: the screen splits along the rendered kerf line and the halves part onto "No middleman between the log and your door." Scroll-scrubbed, 60 frames. | The film plays once by itself when in view; at the end the picture splits on its own; "Play again" | Grey-white, safety yellow `#FFD400`; Unbounded + DM Mono |
| D | **Into the grain** (wild) | What customers come to the store to touch: the grain. Captions: seasoned in Patidar's own yard, logs bought whole, three generations in timber | Opens so close to polished teak that nobody can tell what it is, then pulls back about 175× to a whole door colour-blocked against a lilac wall. A giant live readout says how wide the view is: "2.4 cm across" … "4.2 m across". Ends on "Come and touch it." Scroll-scrubbed, 96 frames. | Plays once by itself; the readout counts up; "Play again" | Lilac, violet `#5B3FD6`; Syne + Instrument Sans + Geist Mono |

Rendering: the RX 9060 XT renders a 1600×900 frame in about 4–20 s at preview quality (48–72 samples).
These are **preview renders** (all frames together: 9.9 MB); the chosen concept gets a full-quality pass
(more frames and samples, a poster, and the phone set re-checked on a real phone).

Checked: arrow keys cycle A → B → C → D with the URL following; no page errors; under reduced motion every
variant drops its scroll track and shows its final frame with all its text; `tsc` and `oxlint` clean; a
production build contains nothing from the prototype.

Files: `A-{desk,phone}-1-hero / -2-pushed / -3-below`, `B-desk-1-hero / -2-turned`,
`B-phone-1-hero / -2-below`, `C-desk-1-start … -5-sawn-page`, `C-phone-1-start / -2-playing / -3-sawn-page`,
`D-desk-1-macro … -4-door`, `D-phone-1-macro / -2-playing / -3-door`.

Verdict (23 Nov 2026): "good enough, but none of them are up to the mark of being a hero page." Parts may come
back elsewhere on the site, not as the hero. Kept as it is at `/reboot/?variant=A-D`. Colours: all four liked;
typefaces: all liked except B's (Schibsted Grotesk).

## Round 0 · the current site (23 Nov 2026) · the baseline, not a prototype

Folder: `round-0-current/`. Live at `/` on `main`, untouched; the reboot works on branch
`creative-reboot`. Captured with headless Chrome against the dev server; in the full-page captures
the scroll reveals are forced visible, and on the home page the hero track is hidden so the rest of
the page reads.

| | What | Idea | Motion |
|---|---|---|---|
| Hero | "Walk right in." | A teak door (Architect Teak) stands close in a dark hall with a drawn brass keyhole on its lock stile. Turn the key or scroll: it swings open, four more doors fly past, and the last opens onto the Door Wall: borrowed photos drifting in 3D, captioned "Every one of these is standing in the store" | One WebGL canvas scrubbed by scroll (380vh track on computers, 340vh on phones), Lenis smooth scroll; the key scrolls the page for you over 3 s; the wall's headline draws itself on |
| Home | Seven bands | 01/02/03 promises ("Three generations of timber", "See it, touch it, then decide", "Factory & showroom, one address") · Choose your world (four arched doorways of timber, door, ply, WPC) · "A few doors we're proud of" (three priced doors) · Our yard → Your home (the middlemen struck through) · four steps to installed · "Nothing is paid online" (₹0 / 50% / Balance) · "The store is open" | Bands fade and rise in on scroll |
| Sections | Timbers · Doors · Ply · WPC | One page template in four colour skins; timber, ply and WPC board shown as generated swatches | Door cards swing open on hover (on touch, when in view) |
| Product | Configurator | The door photo owns the first screen; sliders for height and width to the quarter inch, thickness, back side, frame and hardware; a live, itemised price | The door swings open on hover |

Files: `home-{desk,phone}-1-hero`, `-2-flight`, `-3-wall`, `-4-below-hero`, and a first screen plus a
full page of `/doors`, `/timbers`, `/ply`, `/product/architect-teak-door`, `/shop` and `/visit`
(`<page>-{desk,phone}-{first,full}`).

Verdict: pending (round-1 questions 1 and 2 in `../decisions.md`).
