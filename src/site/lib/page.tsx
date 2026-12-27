import { lazy, type ComponentType } from 'react'

export interface Page {
  /** fetch the page's code; safe to call any number of times */
  load(): Promise<unknown>
  View: ComponentType
}

/**
 * A page whose code is fetched only when it is wanted. Once fetched it renders at once, without React's lazy
 * placeholder in between, so a link whose page was fetched as the finger came down (Site.tsx) opens with no blank.
 */
export function page(get: () => Promise<ComponentType>): Page {
  let Ready: ComponentType | null = null
  let pending: Promise<ComponentType> | null = null
  const load = () =>
    (pending ??= get().then(
      (C) => (Ready = C),
      (e: unknown) => {
        pending = null // a dropped connection, or a new version of the site: the next try asks again
        throw e
      },
    ))
  const Later = lazy(() => load().then((C) => ({ default: C })))
  return { load, View: () => (Ready ? <Ready /> : <Later />) }
}
