import { Link } from 'react-router-dom'
import { config, whatsappLink } from '../../config'
import { Film } from '../Film'
import { StepArt } from '../Icons'
import { WA } from '../lib/links'
import { Visit } from '../Visit'

/**
 * NFC is in the shop but not in the catalogue: nothing is on record about which boards and doors, in what sizes. So the
 * page says how natural fibre composite is made (true of the material, from what its makers publish) and asks what the
 * visitor is making. When the owner lists the range, it goes where the question is (docs/decisions.md, 2026-12-27).
 */
const STEPS = [
  { name: 'Husk', line: 'The shell that comes off the grain when rice is milled.' },
  { name: 'Ground', line: 'It is dried, and ground fine.' },
  { name: 'Bound', line: 'Mixed with a polymer binder that holds the fibre together.' },
  { name: 'Formed', line: 'Pressed or extruded into boards and door skins.' },
  { name: 'Made', line: 'Cut, finished, and made into doors.' },
]
const ASK = whatsappLink(`Hello ${config.brand}, I would like to know what you have in NFC. I am making: `)

export function Nfc() {
  return (
    <>
      <Film
        film="nfc"
        title="Made from rice husk."
        sub="NFC, natural fibre composite: rice husk, bound into boards and doors."
        alt="A tall white court in the sun; beds of rice husk raked into heaps on either side of a stone path, stripes of light from the beams above, and a door at the end."
      >
        <Link className="pd-btn" to="#how">
          How it is made
        </Link>
        <a className="pd-btn pd-btn--line" href={WA} target="_blank" rel="noopener">
          WhatsApp us
        </a>
      </Film>
      <section className="pd-steps" id="how" aria-labelledby="pd-steps-h">
        <div className="pd-list__head">
          <h2 id="pd-steps-h" className="pd-d pd-big">
            From husk to door.
          </h2>
          <p>How natural fibre composite is made.</p>
        </div>
        <ol>
          {STEPS.map((s, i) => (
            <li key={s.name}>
              <StepArt i={i} />
              <h3 className="pd-d">{s.name}</h3>
              <p>{s.line}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="pd-ask" aria-labelledby="pd-ask-h">
        <h2 id="pd-ask-h" className="pd-d pd-big">
          What are you making?
        </h2>
        <p>
          A door, a frame, a wardrobe. Tell us, and we will tell you what we have in NFC, in what sizes, and at what rate.
        </p>
        <a className="pd-btn pd-btn--big" href={ASK} target="_blank" rel="noopener">
          Ask on WhatsApp
        </a>
      </section>
      <Visit title="Come and see it, and feel it." />
    </>
  )
}
