import { useState } from 'react'
import type { ProductImage } from '../data/products'
import { CategoryArt } from './Icons'

/** Where a door has no photograph we may show, or its file is gone (the owner can delete one in /admin). */
export const NoPhoto = () => (
  <span className="pd-nophoto">
    <CategoryArt page="doors" />
    <span>Photo to come</span>
  </span>
)

/** Every catalogue photograph on the site. The files belong to the owner and can go at any time: no broken pictures. */
export function Photo({ photo, sizes, eager = false }: { photo: ProductImage; sizes: string; eager?: boolean }) {
  const [gone, setGone] = useState('')
  if (gone === photo.src) return <NoPhoto />
  return (
    <img
      src={photo.src}
      srcSet={photo.srcSet}
      sizes={sizes}
      width={photo.w}
      height={photo.h}
      alt={photo.alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      onError={() => setGone(photo.src)}
    />
  )
}
