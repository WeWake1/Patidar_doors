import { Link } from 'react-router-dom'
import { Film } from '../Film'
import { bySection, inWorld, isDoor, useProducts } from '../lib/data'
import { WA } from '../lib/links'
import { Cards, ProductRows } from '../Products'
import { Visit } from '../Visit'

/** WPC doors in the monsoon (rendered by tools/render/r6/wpcrain.py). "Designed to be waterproof" is the owner's own
 *  line, and the only claim made here. */
export function Wpc() {
  const wpc = inWorld(useProducts(), 'wpc')
  const doors = wpc.filter(isDoor)
  const boards = wpc.filter((p) => !isDoor(p))
  return (
    <>
      <Film
        film="wpc"
        dark
        title="Made to take the rain."
        sub="WPC doors are designed to be waterproof. Rain, a bathroom, a mopped floor: they are made for the wet."
        alt="Monsoon rain across a narrow court; four WPC doors along the wall opposite, a lamp lit over each, water running down them and pooling on the plinth."
      >
        <Link className="pd-btn pd-btn--light" to="#wpc">
          See the WPC
        </Link>
        <a className="pd-btn pd-btn--line-light" href={WA} target="_blank" rel="noopener">
          WhatsApp us
        </a>
      </Film>
      <section className="pd-list" id="wpc" aria-labelledby="pd-wpcdoors-h">
        <div className="pd-list__head">
          <h2 id="pd-wpcdoors-h" className="pd-d pd-big">
            WPC doors.
          </h2>
          <p>Each made to measure for your doorway. Open one to set your size and see the price.</p>
        </div>
        <Cards list={doors} />
      </section>
      {boards.length > 0 && (
        <section className="pd-list pd-list--tight" aria-labelledby="pd-wpcboards-h">
          <div className="pd-list__head">
            <h2 id="pd-wpcboards-h" className="pd-d pd-big">
              WPC sheets.
            </h2>
            <p>Ask for a rate on WhatsApp, or come and see them at the store.</p>
          </div>
          <ProductRows groups={bySection('wpc', boards)} />
        </section>
      )}
      <Visit title="Come and see them, dry." />
    </>
  )
}
