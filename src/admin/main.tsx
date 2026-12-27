import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { DoorArtDefs } from '../components/DoorArt'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { t } from '../lib/i18n'
/* The admin keeps the stylesheets it was built on (its own sheet reads their colours, and its preview draws a product
   card with them). The storefront has its own: the two are never on one page. */
import '../styles/fonts.css'
import '../styles/global.css'
import '../styles/worlds.css'

const AdminApp = lazy(() => import('./AdminApp'))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ErrorBoundary label="admin">
        <DoorArtDefs />
        <Routes>
          <Route
            path="/admin/*"
            element={
              <Suspense fallback={<div className="ax-pad">{t('ax.loading')}</div>}>
                <AdminApp />
              </Suspense>
            }
          />
        </Routes>
      </ErrorBoundary>
    </BrowserRouter>
  </StrictMode>,
)
