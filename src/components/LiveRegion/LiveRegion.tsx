import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import './LiveRegion.css'

export type Politeness = 'polite' | 'assertive'

export interface AnnounceOptions {
  /**
   * "polite" (default) waits for the screen reader to finish its current
   * utterance. "assertive" interrupts — reserve it for genuinely urgent
   * messages (errors, time-sensitive warnings).
   */
  politeness?: Politeness
}

interface LiveRegionContextValue {
  announce: (message: string, options?: AnnounceOptions) => void
}

const LiveRegionContext = createContext<LiveRegionContextValue | null>(null)

/**
 * LiveRegionProvider — a single, persistent pair of ARIA live regions.
 *
 * The non-obvious rules this encodes, learned the hard way by anyone who has
 * actually listened to the result:
 *
 *   1. The live region elements must already exist in the DOM, empty, BEFORE
 *      a message is inserted. Screen readers attach to live regions on render
 *      and announce *subsequent* mutations. Mounting an element that already
 *      contains the text frequently announces nothing.
 *
 *   2. Use ONE persistent region per politeness level, not a fresh element
 *      per message. Repeatedly mounting role="status" nodes is the single
 *      most common reason "my toast isn't announced" bugs happen.
 *
 *   3. To re-announce identical text (e.g. "Saved" twice in a row) you must
 *      clear the node first, then set it on the next frame. Setting the same
 *      string is a no-op mutation and AT stays silent. We handle that here.
 */
export function LiveRegionProvider({ children }: { children: ReactNode }) {
  const [politeMessage, setPoliteMessage] = useState('')
  const [assertiveMessage, setAssertiveMessage] = useState('')
  const frame = useRef<number | null>(null)

  const announce = useCallback(
    (message: string, options?: AnnounceOptions) => {
      const setter =
        options?.politeness === 'assertive'
          ? setAssertiveMessage
          : setPoliteMessage

      // Clear first so an identical consecutive message still registers as a
      // mutation, then set on the next frame.
      setter('')
      if (frame.current !== null) cancelAnimationFrame(frame.current)
      frame.current = requestAnimationFrame(() => setter(message))
    },
    [],
  )

  const value = useMemo(() => ({ announce }), [announce])

  return (
    <LiveRegionContext.Provider value={value}>
      {children}
      {/*
        role="status" implies aria-live="polite"; role="alert" implies
        aria-live="assertive". We set both the role and aria-live explicitly
        because some AT/browser pairings honor one but not the other.
        aria-atomic ensures the whole message is read, not just the diff.
      */}
      <div
        className="visually-hidden"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {politeMessage}
      </div>
      <div
        className="visually-hidden"
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
      >
        {assertiveMessage}
      </div>
    </LiveRegionContext.Provider>
  )
}

/**
 * Access the announce() function. Must be used under a LiveRegionProvider.
 *
 * Colocated with the provider by convention; the hook export only affects
 * React Fast Refresh in dev, not runtime behavior.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useAnnounce(): LiveRegionContextValue['announce'] {
  const ctx = useContext(LiveRegionContext)
  if (!ctx) {
    throw new Error('useAnnounce must be used within a <LiveRegionProvider>')
  }
  return ctx.announce
}
