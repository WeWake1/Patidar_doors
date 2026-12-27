import { Suspense, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { DoorArtDefs } from '../components/DoorArt'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { ToastProvider } from '../components/Toast'
import { useLiveCatalogue } from '../data/liveCatalog'
import { t } from '../lib/i18n'
import { Cart } from './Cart'
import { Footer } from './Footer'
import { Header } from './Header'
import { useProducts } from './lib/data'
import { headFor, ORIGIN } from './lib/heads'
import { loadPage, PAGES } from './lib/pages'
import { useScrollMemory } from './lib/scroll'
import { NotFound } from './pages/NotFound'

/** Links the store sent out before there were four kinds of product. */
function OldDoorLink() {
  const { id } = useParams()
  return <Navigate to={`/product/${id}`} replace />
}

/** The tab's title and the page's own address follow the visitor. (The first page's are already in its file.) */
function useHead(path: string) {
  const all = useProducts()
  const head = headFor(path, all)
  useEffect(() => {
    document.title = head.title
    const put = (find: string, attr: string, value: string) => document.querySelector(find)?.setAttribute(attr, value)
    put('meta[name="description"]', 'content', head.description)
    put('link[rel="canonical"]', 'href', ORIGIN + path)
  }, [head.title, head.description, path])
}

/** A page's code is on its way as soon as a link to it is touched, pointed at or reached with the keyboard. */
function useEagerLinks() {
  useEffect(() => {
    const soon = (e: Event) => {
      const a = (e.target as Element | null)?.closest?.('a[href^="/"]')
      if (a) void loadPage(new URL((a as HTMLAnchorElement).href).pathname).catch(() => {}) // the tap itself will say so
    }
    const on = ['pointerover', 'touchstart', 'focusin']
    on.forEach((n) => document.addEventListener(n, soon, { passive: true }))
    return () => on.forEach((n) => document.removeEventListener(n, soon))
  }, [])
}

export function Site() {
  const { pathname } = useLocation()
  useLiveCatalogue() // the copy that came with the page is on screen first; this only ever replaces it
  useScrollMemory()
  useHead(pathname)
  useEagerLinks()
  return (
    <>
      <DoorArtDefs />
      <ToastProvider>
        <a
          className="skip-link"
          href="#main"
          onClick={(e) => {
            e.preventDefault()
            document.getElementById('main')?.focus()
          }}
        >
          {t('nav.skip')}
        </a>
        <Header />
        <main id="main" tabIndex={-1}>
          {/* keyed on the address: leaving a page that failed clears it, and the header and footer never go with it */}
          <ErrorBoundary key={pathname} label="page">
            <Suspense fallback={<div className="route-hold" aria-hidden="true" />}>
              <Routes>
                {PAGES.map(([path, { View }]) => (
                  <Route key={path} path={path} element={<View />} />
                ))}
                <Route path="/door/:id" element={<OldDoorLink />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </main>
        <Footer />
        <Cart />
      </ToastProvider>
    </>
  )
}
