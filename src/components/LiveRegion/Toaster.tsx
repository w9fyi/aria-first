import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useAnnounce, type Politeness } from './LiveRegion'
import './Toaster.css'

export interface ToastOptions {
  /** How the message is announced to assistive tech. Defaults to "polite". */
  politeness?: Politeness
  /** Auto-dismiss after this many ms. 0 or omitted keeps it until dismissed. */
  durationMs?: number
}

interface Toast {
  id: number
  message: string
  durationMs: number
}

interface ToasterContextValue {
  toast: (message: string, options?: ToastOptions) => void
}

const ToasterContext = createContext<ToasterContextValue | null>(null)

/**
 * Toaster — transient visible notifications, wired to the live-region
 * announcer so the message is *both* seen and heard.
 *
 * The deliberate design choice here: the visible toast stack is NOT itself an
 * aria-live region. Announcing is delegated to the persistent LiveRegion
 * announcer. This avoids two classic bugs:
 *
 *   - Double announcement: if the visible stack were aria-live AND we also
 *     announced, screen readers would say everything twice.
 *   - Missed announcement: dynamically inserted aria-live nodes are
 *     unreliable; the persistent region is not.
 *
 * The visible toasts remain real, navigable content with labelled dismiss
 * buttons — a screen-reader user can still find and dismiss a toast they
 * heard announced. We intentionally do NOT auto-dismiss assertive (urgent)
 * messages on a timer, because yanking an error away before it can be read
 * is hostile to anyone who navigates more slowly.
 */
export function Toaster({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const announce = useAnnounce()
  const nextId = useRef(0)

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const toast = useCallback(
    (message: string, options?: ToastOptions) => {
      const id = nextId.current++
      const durationMs = options?.durationMs ?? 0
      announce(message, { politeness: options?.politeness })
      setToasts((prev) => [...prev, { id, message, durationMs }])
    },
    [announce],
  )

  const value = useMemo(() => ({ toast }), [toast])

  return (
    <ToasterContext.Provider value={value}>
      {children}
      <div
        className="af-toaster"
        // A labelled region lets users jump to notifications by landmark.
        role="region"
        aria-label="Notifications"
      >
        {toasts.map((t) => (
          <ToastCard key={t.id} toast={t} onDismiss={() => dismiss(t.id)} />
        ))}
      </div>
    </ToasterContext.Provider>
  )
}

function ToastCard({
  toast,
  onDismiss,
}: {
  toast: Toast
  onDismiss: () => void
}) {
  useEffect(() => {
    if (!toast.durationMs) return
    const timer = setTimeout(onDismiss, toast.durationMs)
    return () => clearTimeout(timer)
  }, [toast.durationMs, onDismiss])

  return (
    <div className="af-toast">
      <span className="af-toast__message">{toast.message}</span>
      <button
        type="button"
        className="af-toast__dismiss"
        onClick={onDismiss}
        // A bare "x" glyph has no accessible name; spell it out, and name
        // the specific message so multiple dismiss buttons aren't ambiguous.
        aria-label={`Dismiss notification: ${toast.message}`}
      >
        <span aria-hidden="true">×</span>
      </button>
    </div>
  )
}

/**
 * Access the toast() function. Must be used under a <Toaster>.
 * Colocated with the provider; the hook export only affects dev Fast Refresh.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useToast(): ToasterContextValue['toast'] {
  const ctx = useContext(ToasterContext)
  if (!ctx) throw new Error('useToast must be used within a <Toaster>')
  return ctx.toast
}
