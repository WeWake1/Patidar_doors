// PROTOTYPE round 6 · WPC. The owner: "combination of O and S where we can show multiple wpc doors along with rain,
// as wpc doors are especially designed to be waterproof." Round 4's O walked along a hall of doors; round 5's S was
// the monsoon. Here, four WPC doors (the catalogue's two, twice) along an exterior wall across a narrow court in a
// downpour: water runs down the doors and pools on the plinth, the lamps over them are lit, and the camera walks
// the verandah opposite until it stops square on to one (tools/render/r6/wpcrain.py). "Designed to be waterproof" is
// the owner's own line; no other claim is made. Then the WPC doors (each opens its page) and the WPC sheets.
import { bySection, inWorld, isDoor, useProducts } from './data'
import { DoorCard } from './Doors'
import { Film } from './Film'
import { Foot, Header, ProductRows, Visit, WA } from './Shell'
import './r6.css'

export function Wpc() {
  const all = useProducts()
  const wpc = inWorld(all, 'wpc')
  const doors = wpc.filter(isDoor)
  const boards = wpc.filter((p) => !isDoor(p))
  return (
    <div className="rb r6 r6-wpc" id="top">
      <Header current="wpc" tone="light" />
      <Film
        film="wpc"
        dark
        title="Made to take the rain."
        sub="WPC doors are designed to be waterproof. Rain, a bathroom, a mopped floor: they are made for the wet."
        alt="Monsoon rain across a narrow court; four WPC doors along the wall opposite, a lamp lit over each, water running down them and pooling on the plinth."
      >
        <a className="r6-btn r6-btn--light" href="#wpc">
          See the WPC
        </a>
        <a className="r6-btn r6-btn--line-light" href={WA}>
          WhatsApp us
        </a>
      </Film>
      <section className="r6-list" id="wpc" aria-labelledby="r6-wpcdoors-h">
        <div className="r6-list__head">
          <h2 id="r6-wpcdoors-h" className="r6-h2">
            WPC doors.
          </h2>
          <p>Each made to measure for your doorway. Open one to set your size and see the price.</p>
        </div>
        <div className="r6-cards r6-cards--few">
          {doors.map((p) => (
            <DoorCard key={p.id} p={p} />
          ))}
        </div>
      </section>
      {boards.length > 0 && (
        <section className="r6-list r6-list--tight" aria-labelledby="r6-wpcboards-h">
          <div className="r6-list__head">
            <h2 id="r6-wpcboards-h" className="r6-h2">
              WPC sheets.
            </h2>
            <p>Ask for a rate on WhatsApp, or come and see them at the store.</p>
          </div>
          <ProductRows groups={bySection(boards)} start={doors.length + 1} />
        </section>
      )}
      <Visit title="Come and see them, dry." />
      <Foot note="the rain is a render" />
    </div>
  )
}
