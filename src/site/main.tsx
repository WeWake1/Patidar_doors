import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { CartProvider } from '../cart/CartContext'
import { ErrorBoundary } from '../components/ErrorBoundary'
import './fonts.css'
import './site.css'
import './home/home.css'
import { loadPage } from './lib/pages'
import { Site } from './Site'

function sessionStorageHas(key: string) {
  try {
    return sessionStorage.getItem(key) !== null
  } catch {
    return false
  }
}

/* The page is already on screen: scripts/build-pages.mjs wrote it into the file. Its code is fetched first, so that React
   puts the same page in its place in one step, with nothing blank between the two. */
await loadPage(window.location.pathname).catch(() => {}) // failed: the page's own error screen says what to do
// the owner is choosing a typeface: ?type=<id> (lib/type.ts)
if (/[?&]type=/.test(window.location.search) || sessionStorageHas('pd-type')) await import('./lib/type').then((m) => m.wearFace(), () => {})
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <div className="pd">
        <ErrorBoundary label="root">
          <CartProvider>
            <Site />
          </CartProvider>
        </ErrorBoundary>
      </div>
    </BrowserRouter>
  </StrictMode>,
)
