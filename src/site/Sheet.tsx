import { useEffect, useRef, type ReactNode } from 'react'
import { useScrollLock } from './lib/scroll'

/**
 * Something that opens over the page: the menu, the cart. It is the browser's own <dialog>, so focus stays inside it,
 * Escape closes it, the page behind is out of reach, and focus goes back to the button that opened it.
 */
export function Sheet({
  open,
  onClose,
  label,
  className,
  children,
}: {
  open: boolean
  onClose: () => void
  label: string
  className: string
  children: ReactNode
}) {
  const box = useRef<HTMLDialogElement>(null)
  useScrollLock(open)
  useEffect(() => {
    const d = box.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog
      ref={box}
      className={`pd-sheet ${className}`}
      aria-label={label}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()} // the dimmed page around it
    >
      {open && children}
    </dialog>
  )
}
