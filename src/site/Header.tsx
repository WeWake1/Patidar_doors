import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useCart } from '../cart/CartContext'
import { config } from '../config'
import { t } from '../lib/i18n'
import { SECTIONS, WA } from './lib/links'
import { Sheet } from './Sheet'

const Brand = () => (
  <Link className="pd-brand" to="/" aria-label={t('nav.home')}>
    <img src="/images/logo/patidar-mark.png" width={21} height={30} alt="" />
    <span>{config.brand}</span>
  </Link>
)

/** The two pages that open on a dark picture. */
const DARK = new Set(['/wpc'])

export function Header() {
  const { pathname } = useLocation()
  const cart = useCart()
  const [menu, setMenu] = useState(false)
  // over the page's own opening at the top; out of the way going down; back, on solid ground, going up
  const [at, setAt] = useState<'top' | 'away' | 'back'>('top')
  const seen = useRef(0)

  useEffect(() => setMenu(false), [pathname])
  useEffect(() => {
    seen.current = window.scrollY
    setAt(window.scrollY < 8 ? 'top' : 'away')
    const onScroll = () => {
      const y = window.scrollY
      if (y < 8) setAt('top')
      else if (Math.abs(y - seen.current) < 6) return // a thumb resting on the screen is not a direction
      else setAt(y > seen.current ? 'away' : 'back')
      seen.current = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [pathname])

  const light = at === 'top' && DARK.has(pathname)
  return (
    <header className={`pd-head${light ? ' pd-head--light' : ''}`} data-at={at}>
      <Brand />
      <nav className="pd-nav" aria-label="What we sell">
        {SECTIONS.map((s) => (
          <NavLink key={s.page} to={`/${s.page}`}>
            {s.name}
          </NavLink>
        ))}
        <NavLink to="/visit" className="pd-nav__visit">
          Visit
        </NavLink>
      </nav>
      {cart.count ? (
        <button
          type="button"
          className="pd-cta"
          onClick={cart.openCart}
          aria-label={t('nav.cartOpen', { count: cart.count })}
        >
          Cart&nbsp;<b className="pd-cta__n">{cart.count}</b>
        </button>
      ) : (
        <a className="pd-cta" href={WA} target="_blank" rel="noopener">
          WhatsApp
        </a>
      )}
      <button type="button" className="pd-menu-btn" aria-haspopup="dialog" aria-expanded={menu} onClick={() => setMenu(true)}>
        Menu
      </button>
      <Sheet open={menu} onClose={() => setMenu(false)} label="Menu" className="pd-menu">
        <div className="pd-menu__in">
          <div className="pd-menu__top">
            <Brand />
            <button type="button" className="pd-menu__close" onClick={() => setMenu(false)}>
              Close
            </button>
          </div>
          <nav aria-label="What we sell">
            <ul className="pd-menu__what">
              {SECTIONS.map((s) => (
                <li key={s.page}>
                  <NavLink className="pd-d" to={`/${s.page}`} onClick={() => setMenu(false)}>
                    {s.name}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="More">
            <ul className="pd-menu__more">
              <li>
                <NavLink to="/shop" onClick={() => setMenu(false)}>
                  Everything we sell
                </NavLink>
              </li>
              <li>
                <NavLink to="/visit" onClick={() => setMenu(false)}>
                  Visit the store
                </NavLink>
              </li>
              <li>
                <NavLink to="/faq" onClick={() => setMenu(false)}>
                  Questions
                </NavLink>
              </li>
              <li>
                <NavLink to="/policies" onClick={() => setMenu(false)}>
                  Policies
                </NavLink>
              </li>
            </ul>
          </nav>
          <div className="pd-menu__ctas">
            <a className="pd-btn" href={WA} target="_blank" rel="noopener">
              WhatsApp us
            </a>
            <a className="pd-btn pd-btn--line" href={config.mapsUrl} target="_blank" rel="noopener">
              Directions
            </a>
          </div>
        </div>
      </Sheet>
    </header>
  )
}
