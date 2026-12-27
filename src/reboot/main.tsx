// PROTOTYPE · creative reboot. Every round of hero concepts on one dev-only page, each round kept exactly as it
// was judged: /reboot/?variant=A|B|C|D is round 1 (23 Nov 2026), E|F|G|H round 2, I|J|K|L round 3, M|N|O|P
// round 4, Q|R|S|T round 5. The letters never repeat across rounds, so a link to an earlier round still opens what
// it opened then. Round 6 (14 Dec 2026) is a whole site rather than four heroes, so its keys are page names:
// ?variant=home|timbers|doors|door|ply|wpc|nfc (a door's page takes &id=<product id>);
// home-still and home-drawn are home with other things behind its five doors, to choose between; home-ways and
// home-saw are the home page's earlier versions, as judged. &type=<id> sets round 6 in one of the typefaces to choose
// from (r6/type.ts), the bar's "Aa" button (or the T key) goes to the next, and ?variant=type shows them side by side.
// The arrow keys and the bottom bar move within a round; the round label switches rounds. Nothing here is imported by
// the live site (src/main.tsx), and reboot/index.html is not a build input. Write-up: docs/prototypes/README.md.
import { StrictMode, useCallback, useEffect, useState, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import './reboot.css'
import { Switcher, type RoundMeta } from './Switcher'
import { Weight } from './r1/a/Weight'
import { Stack } from './r1/b/Stack'
import { Cut } from './r1/c/Cut'
import { Grain } from './r1/d/Grain'
import { Knock } from './r2/e/Knock'
import { Actual } from './r2/f/Actual'
import { NextDoor } from './r2/g/NextDoor'
import { YourName } from './r2/h/YourName'
import { Arrival } from './r3/i/Arrival'
import { Pavilion } from './r3/j/Pavilion'
import { ObjectHero } from './r3/k/ObjectHero'
import { OneRoom } from './r3/l/OneRoom'
import { ArrivalII, GoldenHour, Hall, Nightfall } from './r4/Films'
import { ArrivalFilmed, ComeIn, Courtyard, Monsoon } from './r5/Films'
import { Door } from './r6/Door'
import { Doors } from './r6/Doors'
import { Home, HomeDrawn, HomeStill } from './r6/Home'
import { HomeSaw } from './r6/HomeSaw'
import { HomeWays } from './r6/HomeWays'
import { Nfc } from './r6/Nfc'
import { Ply } from './r6/Ply'
import { Timbers } from './r6/Timbers'
import { loadLook, LOOKS, lookFromUrl, setLook } from './r6/type'
import { Types } from './r6/Types'
import { Wpc } from './r6/Wpc'

type Variant = { key: string; name: string; View: () => ReactElement }
const ROUNDS: (RoundMeta & { variants: Variant[] })[] = [
  {
    label: 'Round 1',
    variants: [
      { key: 'A', name: 'The weight', View: Weight },
      { key: 'B', name: 'Four materials, one roof', View: Stack },
      { key: 'C', name: 'The first cut', View: Cut },
      { key: 'D', name: 'Into the grain', View: Grain },
    ],
  },
  {
    label: 'Round 2',
    variants: [
      { key: 'E', name: 'Knock', View: Knock },
      { key: 'F', name: 'Actual size', View: Actual },
      { key: 'G', name: 'Next door', View: NextDoor },
      { key: 'H', name: 'Your name here', View: YourName },
    ],
  },
  {
    label: 'Round 3',
    variants: [
      { key: 'I', name: 'Arrival', View: Arrival },
      { key: 'J', name: 'Pavilion (live 3D)', View: Pavilion },
      { key: 'K', name: 'Object (live 3D)', View: ObjectHero },
      { key: 'L', name: 'One room', View: OneRoom },
    ],
  },
  {
    label: 'Round 4',
    variants: [
      { key: 'M', name: 'Arrival II', View: ArrivalII },
      { key: 'N', name: 'Nightfall', View: Nightfall },
      { key: 'O', name: 'The hall', View: Hall },
      { key: 'P', name: 'Late light', View: GoldenHour },
    ],
  },
  {
    label: 'Round 5',
    variants: [
      { key: 'Q', name: 'Arrival, filmed', View: ArrivalFilmed },
      { key: 'R', name: 'Come in', View: ComeIn },
      { key: 'S', name: 'Monsoon', View: Monsoon },
      { key: 'T', name: 'Courtyard', View: Courtyard },
    ],
  },
  {
    label: 'Round 6',
    variants: [
      { key: 'HOME', name: 'Home · films', View: () => <Home /> },
      { key: 'TYPE', name: 'Typefaces, side by side', View: Types },
      { key: 'HOME-STILL', name: 'Home · pictures', View: HomeStill },
      { key: 'HOME-DRAWN', name: 'Home · drawings', View: HomeDrawn },
      { key: 'TIMBERS', name: 'Timbers', View: Timbers },
      { key: 'DOORS', name: 'Doors', View: Doors },
      { key: 'DOOR', name: 'One door', View: Door },
      { key: 'PLY', name: 'Ply', View: Ply },
      { key: 'WPC', name: 'WPC', View: Wpc },
      { key: 'NFC', name: 'NFC', View: Nfc },
      { key: 'HOME-WAYS', name: 'Home, second version', View: HomeWays },
      { key: 'HOME-SAW', name: 'Home, first version', View: HomeSaw },
    ],
  },
]
const ALL = ROUNDS.flatMap((r) => r.variants)
/** Round 6's pages take the typeface being tried, except the home pages kept as they were judged, and the page that
 *  shows every one. */
const typed = (k: string) =>
  ROUNDS[ROUNDS.length - 1].variants.some((v) => v.key === k) && !['HOME-WAYS', 'HOME-SAW', 'TYPE'].includes(k)
const LATEST = ROUNDS[ROUNDS.length - 1].variants[0].key

const fromUrl = () => {
  const q = new URLSearchParams(window.location.search)
  const k = (q.get('variant') ?? '').toUpperCase()
  if (ALL.some((v) => v.key === k)) return k
  const r = Number(q.get('round'))
  return ROUNDS[r - 1]?.variants[0].key ?? LATEST
}

function Reboot() {
  const [key, setKey] = useState(fromUrl)
  const [look, pickLook] = useState(lookFromUrl)
  const pick = useCallback((k: string) => {
    const u = new URL(window.location.href)
    u.searchParams.set('variant', k)
    u.searchParams.delete('round')
    window.history.replaceState(null, '', u)
    document.documentElement.dataset.variant = k
    window.scrollTo(0, 0)
    setKey(k)
  }, [])
  useEffect(() => setLook(typed(key) ? look : null), [key, look])
  const nextLook = useCallback(() => {
    const l = LOOKS[(LOOKS.indexOf(look) + 1) % LOOKS.length]
    // the fonts first, then the change: never a flash of the wrong letters
    void loadLook(l).then(() => {
      const u = new URL(window.location.href)
      u.searchParams.set('type', l.id)
      window.history.replaceState(null, '', u)
      pickLook(l)
    })
  }, [look])
  const v = ALL.find((x) => x.key === key) ?? ALL[0]
  useEffect(() => {
    document.title = `${v.name} · Patidar Doors (prototype)`
  }, [v])
  return (
    <>
      <v.View key={v.key} />
      <Switcher
        rounds={ROUNDS}
        current={key}
        onPick={pick}
        type={typed(key) ? { name: look.name, n: LOOKS.indexOf(look) + 1, of: LOOKS.length, onNext: nextLook } : undefined}
      />
    </>
  )
}

const first = lookFromUrl()
void loadLook(first)
if (typed(fromUrl())) setLook(first) // before the first paint

const el = document.getElementById('root')
if (el) {
  createRoot(el).render(
    <StrictMode>
      <Reboot />
    </StrictMode>,
  )
}
