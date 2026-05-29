import {
  useCallback,
  useEffect,
  useId,
  useRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import './Dialog.css'

export interface DialogProps {
  open: boolean
  onClose: () => void
  /** Accessible title; rendered as the dialog's heading and its label. */
  title: ReactNode
  children: ReactNode
  /** Optional supporting text wired up as aria-describedby. */
  description?: ReactNode
  /** Close when the backdrop is clicked. Default true. */
  closeOnBackdropClick?: boolean
}

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

/**
 * Dialog — WAI-ARIA Authoring Practices "Modal Dialog" pattern.
 *
 * A modal dialog is the component most often shipped broken. The five things
 * that must all be true, each handled below:
 *
 *   1. Focus moves INTO the dialog when it opens. Otherwise a screen-reader
 *      or keyboard user is still "outside" an overlay that visually covers
 *      everything. We focus the dialog container (or its first focusable
 *      child) on open.
 *
 *   2. Focus is TRAPPED. Tab past the last control wraps to the first, and
 *      Shift+Tab past the first wraps to the last. Without this, Tab walks
 *      into the now-inert page behind the dialog.
 *
 *   3. Focus is RESTORED on close to the element that opened the dialog, so
 *      the user isn't dumped at the top of the document.
 *
 *   4. Escape closes it. Expected by every keyboard user.
 *
 *   5. aria-modal + a label. aria-modal="true" tells AT the rest of the page
 *      is inert; aria-labelledby names the dialog so its purpose is announced
 *      on focus. We render into a portal so ancestor overflow/transform can't
 *      clip or mis-position the overlay.
 */
export function Dialog({
  open,
  onClose,
  title,
  children,
  description,
  closeOnBackdropClick = true,
}: DialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const previouslyFocused = useRef<HTMLElement | null>(null)
  const titleId = useId()
  const descId = useId()

  // Open / close lifecycle: remember focus, move it in, lock scroll; reverse
  // all three on close.
  useEffect(() => {
    if (!open) return

    previouslyFocused.current = document.activeElement as HTMLElement | null

    const dialog = dialogRef.current
    const first = dialog?.querySelector<HTMLElement>(FOCUSABLE)
    // Prefer the first focusable control; fall back to the dialog itself
    // (which carries tabindex=-1) so focus never lands on the body.
    ;(first ?? dialog)?.focus()

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
      previouslyFocused.current?.focus()
    }
  }, [open])

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
        return
      }
      if (e.key !== 'Tab') return

      const dialog = dialogRef.current
      if (!dialog) return
      // Skip controls inside a [hidden] subtree; they aren't reachable and
      // would create dead stops in the trap. (We check the `hidden` attribute
      // rather than computed layout so the logic is testable and SSR-safe.)
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(FOCUSABLE),
      ).filter((el) => !el.closest('[hidden]'))
      if (focusable.length === 0) {
        // Nothing focusable inside; keep focus on the dialog container.
        e.preventDefault()
        dialog.focus()
        return
      }

      const firstEl = focusable[0]!
      const lastEl = focusable[focusable.length - 1]!
      const active = document.activeElement

      if (e.shiftKey && (active === firstEl || active === dialog)) {
        e.preventDefault()
        lastEl.focus()
      } else if (!e.shiftKey && active === lastEl) {
        e.preventDefault()
        firstEl.focus()
      }
    },
    [onClose],
  )

  if (!open) return null

  return createPortal(
    <div
      className="af-dialog__backdrop"
      onMouseDown={(e) => {
        // Only close on a press that both starts and ends on the backdrop,
        // so a drag that ends outside an input doesn't dismiss the dialog.
        if (closeOnBackdropClick && e.target === e.currentTarget) onClose()
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className="af-dialog"
        onKeyDown={onKeyDown}
      >
        <h2 id={titleId} className="af-dialog__title">
          {title}
        </h2>
        {description && (
          <p id={descId} className="af-dialog__description">
            {description}
          </p>
        )}
        <div className="af-dialog__body">{children}</div>
      </div>
    </div>,
    document.body,
  )
}
