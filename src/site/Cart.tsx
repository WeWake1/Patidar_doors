import { useNavigate } from 'react-router-dom'
import { MAX_QTY_PER_LINE, useCart } from '../cart/CartContext'
import { config } from '../config'
import { fmtINR } from '../lib/format'
import { t } from '../lib/i18n'
import { useProducts } from './lib/data'
import { productHref } from './lib/links'
import { NoPhoto } from './Photo'
import { Picture } from './Products'
import { Sheet } from './Sheet'

/** The cart. Prices are for a door made, brought and fitted; the order leaves on WhatsApp and nothing is paid here. */
export function Cart() {
  const cart = useCart()
  const all = useProducts()
  const navigate = useNavigate()
  const go = (to: string) => {
    cart.closeCart()
    navigate(to)
  }
  return (
    <Sheet open={cart.isOpen} onClose={cart.closeCart} label={t('cart.title')} className="pd-cart drawer">
      <div className="drawer__head">
        <h2 className="pd-d">{t('cart.title')}</h2>
        <button type="button" className="drawer__close" onClick={cart.closeCart} aria-label={t('cart.close')}>
          Close
        </button>
      </div>
      {cart.lines.length === 0 ? (
        <div className="drawer__empty">
          <p className="pd-d pd-title">{t('cart.empty.title')}</p>
          <p>{t('cart.empty.body')}</p>
          <button type="button" className="pd-btn" onClick={() => go('/doors')}>
            See the doors
          </button>
        </div>
      ) : (
        <>
          <ul className="drawer__body">
            {cart.lines.map((l) => {
              const p = all.find((x) => x.id === l.productId)
              return (
              <li key={l.key} className="drawer__line">
                <button type="button" className="drawer__thumb" onClick={() => go(productHref(l.productId))} aria-label={l.name}>
                  {p ? <Picture p={p} sizes="72px" /> : <NoPhoto />}
                </button>
                <div className="drawer__line-main">
                  <h3 className="drawer__line-name">{l.name}</h3>
                  <p className="drawer__line-meta">
                    {l.sizeLabel}
                    {l.toneName && `, ${l.toneName}`}
                  </p>
                  <p className="drawer__line-meta">{l.optsLabel}</p>
                  <div className="drawer__line-controls">
                    <div className="qty">
                      <button type="button" onClick={() => cart.setQty(l.key, -1)} aria-label={t('cart.decrease', { name: l.name })}>
                        −
                      </button>
                      <span>{l.qty}</span>
                      <button
                        type="button"
                        onClick={() => cart.setQty(l.key, 1)}
                        disabled={l.qty >= MAX_QTY_PER_LINE}
                        aria-label={t('cart.increase', { name: l.name })}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="drawer__remove"
                      onClick={() => cart.remove(l.key)}
                      aria-label={t('cart.removeNamed', { name: l.name })}
                    >
                      {t('cart.remove')}
                    </button>
                  </div>
                  {l.qty >= MAX_QTY_PER_LINE && <p className="drawer__cap">{t('cart.maxQty')}</p>}
                </div>
                <div className="drawer__line-total">
                  {fmtINR(l.lineTotal)}
                  {l.qty > 1 && <small>{t('cart.each', { price: fmtINR(l.unitPrice) })}</small>}
                </div>
              </li>
              )
            })}
          </ul>
          <div className="drawer__foot">
            <p className="drawer__foot-row">
              <span>{t('cart.included', { city: config.serviceCity })}</span>
              <span className="drawer__included">{t('cart.includedValue')}</span>
            </p>
            <p className="drawer__foot-row drawer__foot-row--total">
              <span>{t('cart.subtotal')}</span>
              <span className="drawer__subtotal pd-d">{fmtINR(cart.subtotal)}</span>
            </p>
            <button type="button" className="pd-btn pd-btn--big pd-btn--block" onClick={() => go('/checkout')}>
              {t('cart.checkout')}
            </button>
            <p className="drawer__note">{t('cart.note')}</p>
          </div>
        </>
      )}
    </Sheet>
  )
}
