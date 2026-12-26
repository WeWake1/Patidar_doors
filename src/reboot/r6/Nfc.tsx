// PROTOTYPE round 6 · NFC. The owner: "as you know that is made from a very unique process and it must required
// something unique too, something like the M." So round 4's M, the tall white entrance court with the sun through its
// fins, turned into a husk yard: beds of rice husk raked into heaps where the rill was, and the camera cranes down from
// under the beams along them to the door at the end, an NFC door (tools/render/r6/husk.py). Then how NFC is made, in
// five steps, and the NFC range.
// ⚠️ NFC is not in the catalogue and nothing about Patidar's NFC is on record. "Natural fibre composite, made from rice
// husk" and the five steps are drafted from what NFC makers publish (rice husk ground and bound with a polymer, then
// formed into boards and door skins); the products are visible placeholders. All of it is to confirm with the client.
import { Film } from './Film'
import { StepArt } from './Icons'
import { Foot, Header, Visit, WA } from './Shell'
import './r6.css'

const STEPS = [
  { name: 'Husk', line: 'Rice husk: the shell that comes off the grain when rice is milled.' },
  { name: 'Ground', line: 'Dried, and ground fine.' },
  { name: 'Bound', line: 'Mixed with a polymer binder that holds the fibre together.' },
  { name: 'Formed', line: 'Pressed or extruded into boards and door skins.' },
  { name: 'Made', line: 'Cut, finished and made into doors.' },
]

const RANGE = [
  { name: '{{NFC doors}}', tag: '{{designs, sizes and finishes, to come from Patidar}}' },
  { name: '{{NFC door frames}}', tag: '{{if Patidar sells them}}' },
  { name: '{{NFC boards}}', tag: '{{thicknesses and sheet sizes, to come from Patidar}}' },
]

export function Nfc() {
  return (
    <div className="rb r6 r6-nfc" id="top">
      <Header current="nfc" />
      <Film
        film="nfc"
        title="Made from rice husk."
        sub="NFC, natural fibre composite: rice husk, bound into boards and doors."
        alt="A tall white court in the sun; beds of rice husk raked into heaps on either side of a stone path, stripes of light from the beams above, and a door at the end."
      >
        <a className="r6-btn r6-btn--ink" href="#how">
          How it is made
        </a>
        <a className="r6-btn r6-btn--line" href={WA}>
          WhatsApp us
        </a>
      </Film>
      <section className="r6-steps" id="how" aria-labelledby="r6-steps-h">
        <h2 id="r6-steps-h" className="r6-h2">
          From husk to door.
        </h2>
        <ol>
          {STEPS.map((s, i) => (
            <li key={s.name}>
              <span className="r6-steps__n">{String(i + 1).padStart(2, '0')}</span>
              <StepArt i={i} />
              <h3>{s.name}</h3>
              <p>{s.line}</p>
            </li>
          ))}
        </ol>
        <p className="r6-flag">
          To confirm with Patidar: what their NFC is made of and how. These steps are drafted from what NFC makers
          publish.
        </p>
      </section>
      <section className="r6-list r6-list--tight" aria-labelledby="r6-nfc-h">
        <div className="r6-list__head">
          <h2 id="r6-nfc-h" className="r6-h2">
            The NFC range.
          </h2>
          <p>{'{{what Patidar stocks in NFC, to come}}'}</p>
        </div>
        <div className="r6-rows">
          <ol>
            {RANGE.map((r, i) => (
              <li key={r.name} className="r6-row r6-row--todo">
                <span className="r6-row__n">{String(i + 1).padStart(2, '0')}</span>
                <span className="r6-swatch r6-swatch--nfc" aria-hidden="true" />
                <span className="r6-row__name">{r.name}</span>
                <span className="r6-row__tag">{r.tag}</span>
                <a className="r6-row__ask" href={WA}>
                  Ask about it <span aria-hidden="true">→</span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <Visit title="Come and see it, and feel it." />
      <Foot note="the husk yard is a render; everything about NFC is to confirm" />
    </div>
  )
}
