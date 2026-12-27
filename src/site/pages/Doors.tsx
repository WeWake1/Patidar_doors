import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { Product } from '../../data/products'
import { Arrow } from '../Icons'
import { cleanLeaf, isDoor, ROW_STARTS_AT, useProducts } from '../lib/data'
import { useReduced, useWide } from '../lib/env'
import { productHref } from '../lib/links'
import { Cards } from '../Products'
import type { Row } from '../three/row'
import { Visit } from '../Visit'

/** The door they were in front of when they left this page: Back returns to it. */
let faced: string | null = null

function DoorRow({ doors }: { doors: Product[] }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const row = useRef<Row | null>(null)
  const wide = useWide()
  const reduced = useReduced()
  const navigate = useNavigate()
  const [facing, setFacing] = useState(() => {
    const at = (id: string | null) => doors.findIndex((d) => d.id === id)
    return Math.max(at(faced) >= 0 ? at(faced) : at(ROW_STARTS_AT), 0)
  })
  const [midway] = useState(() => !!faced && faced !== ROW_STARTS_AT)
  const [flat, setFlat] = useState(false) // no 3D on this machine: the still picture stays
  const now = useRef({ doors, facing })
  now.current = { doors, facing }
  // the row is built again only when the doors or their pictures change, not each time the catalogue is re-read
  const key = doors.map((d) => cleanLeaf(d)?.src).join()

  useEffect(() => {
    const cv = canvas.current
    if (!cv) return
    let live = true
    import('../three/row')
      .then(({ startRow }) => {
        if (!live) return
        const { doors, facing } = now.current
        row.current = startRow({
          canvas: cv,
          doors: doors.flatMap((d) => {
            const l = cleanLeaf(d)
            return l ? [{ id: d.id, src: l.src, w: l.w, h: l.h }] : []
          }),
          first: Math.min(facing, doors.length - 1),
          wide,
          reduced,
          onFacing: (i) => {
            faced = doors[i].id
            setFacing(i)
          },
          onOpen: (i) => navigate(productHref(doors[i].id)),
        })
      })
      .catch(() => live && setFlat(true))
    return () => {
      live = false
      row.current?.destroy()
      row.current = null
    }
  }, [key, wide, reduced, navigate])

  const d = doors[Math.min(facing, doors.length - 1)]
  return (
    <div className={`pd-row3d${midway ? ' is-midway' : ''}`}>
      <div className="pd-row3d__view">
        <picture>
          <source media="(min-width: 901px)" srcSet="/images/hero/doors-desk.webp" />
          <img
            src="/images/hero/doors-phone.webp"
            alt="Our doors in a row on a stone terrace under a white pergola, in a garden; the sun falls through the pergola in stripes across them."
            fetchPriority="high"
          />
        </picture>
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <div className="pd-row3d__bar">
        {!flat && (
          <button type="button" onClick={() => row.current?.step(-1)} aria-label="Previous door">
            <Arrow back />
          </button>
        )}
        {d && (
          <Link to={productHref(d.id)}>
            <span className="pd-d">{d.name}</span>
            <small>See this door</small>
          </Link>
        )}
        {!flat && (
          <button type="button" onClick={() => row.current?.step(1)} aria-label="Next door">
            <Arrow />
          </button>
        )}
      </div>
    </div>
  )
}

export function Doors() {
  const all = useProducts()
  const doors = useMemo(() => all.filter(isDoor), [all])
  const row = useMemo(() => doors.filter((p) => cleanLeaf(p)), [doors])
  return (
    <>
      <section className="pd-dhero" aria-labelledby="pd-doors-h">
        <div className="pd-dhero__copy">
          <h1 id="pd-doors-h" className="pd-d pd-title">
            Doors, in daylight.
          </h1>
          <p className="pd-sub">
            {row.length} of our doors in a row, in the sun. Drag along them, or let it walk you past every one. Tap a door to
            open it.
          </p>
        </div>
        {row.length > 0 && <DoorRow doors={row} />}
      </section>
      <section className="pd-list" id="all" aria-labelledby="pd-alldoors-h">
        <div className="pd-list__head">
          <h2 id="pd-alldoors-h" className="pd-d pd-big">
            Every door.
          </h2>
          <p>{doors.length} designs, each made to measure for your doorway. Open one to set your size and see the price.</p>
        </div>
        <Cards list={doors} />
      </section>
      <Visit title="Then come and see them for real." />
    </>
  )
}
