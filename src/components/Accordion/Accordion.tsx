import { useId, useRef, useState, type ReactNode, type KeyboardEvent } from 'react'
import './Accordion.css'

export interface AccordionItem {
  /** Stable identifier for the item; used to track expanded state. */
  id: string
  /** Visible label shown in the header button. */
  title: ReactNode
  /** Panel contents, revealed when the item is expanded. */
  content: ReactNode
}

export interface AccordionProps {
  items: AccordionItem[]
  /**
   * Allow more than one panel open at once. When false (default), opening a
   * panel closes the others — the classic "single-select" accordion.
   */
  allowMultiple?: boolean
  /** IDs of items expanded on first render (uncontrolled). */
  defaultExpanded?: string[]
  /**
   * Heading level for each item's header. The button is always wrapped in a
   * real heading so screen-reader users can navigate by heading and
   * understand the document outline. Defaults to 3.
   */
  headingLevel?: 2 | 3 | 4 | 5 | 6
}

/**
 * Accordion — WAI-ARIA Authoring Practices "Accordion" pattern.
 *
 * Why the markup is shaped this way:
 *   - Each toggle is a native <button>, so Enter/Space and the
 *     button role come for free — no key handlers needed for activation.
 *   - The button is wrapped in a heading (<h3> by default). A screen-reader
 *     user navigating by heading lands on each section title; without the
 *     heading the accordion is invisible to that (very common) navigation mode.
 *   - aria-expanded tells AT whether the panel is open. aria-controls links
 *     the button to its panel.
 *   - The panel is a role="region" labelled by its button, so when a user
 *     navigates into it by landmark/region they hear which section they are in.
 *
 * Arrow-key support (Up/Down/Home/End between headers) is provided as a
 * convenience the APG recommends; activation still works without it.
 */
export function Accordion({
  items,
  allowMultiple = false,
  defaultExpanded = [],
  headingLevel = 3,
}: AccordionProps) {
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set(defaultExpanded),
  )
  const baseId = useId()
  const headerRefs = useRef<Map<string, HTMLButtonElement>>(new Map())

  const Heading = `h${headingLevel}` as const

  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        if (!allowMultiple) next.clear()
        next.add(id)
      }
      return next
    })
  }

  function focusHeaderAt(index: number) {
    const clamped = (index + items.length) % items.length
    const id = items[clamped]?.id
    if (id) headerRefs.current.get(id)?.focus()
  }

  function onHeaderKeyDown(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        focusHeaderAt(index + 1)
        break
      case 'ArrowUp':
        e.preventDefault()
        focusHeaderAt(index - 1)
        break
      case 'Home':
        e.preventDefault()
        focusHeaderAt(0)
        break
      case 'End':
        e.preventDefault()
        focusHeaderAt(items.length - 1)
        break
    }
  }

  return (
    <div className="af-accordion">
      {items.map((item, index) => {
        const isOpen = expanded.has(item.id)
        const buttonId = `${baseId}-btn-${item.id}`
        const panelId = `${baseId}-panel-${item.id}`
        return (
          <div className="af-accordion__item" key={item.id}>
            <Heading className="af-accordion__heading">
              <button
                type="button"
                id={buttonId}
                className="af-accordion__trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                onKeyDown={(e) => onHeaderKeyDown(e, index)}
                ref={(el) => {
                  if (el) headerRefs.current.set(item.id, el)
                  else headerRefs.current.delete(item.id)
                }}
              >
                <span className="af-accordion__title">{item.title}</span>
                <span className="af-accordion__icon" aria-hidden="true">
                  {isOpen ? '−' : '+'}
                </span>
              </button>
            </Heading>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className="af-accordion__panel"
              hidden={!isOpen}
            >
              <div className="af-accordion__panel-inner">{item.content}</div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
