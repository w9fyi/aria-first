import {
  useId,
  useRef,
  useState,
  type ReactNode,
  type KeyboardEvent,
} from 'react'
import './Tabs.css'

export interface TabItem {
  id: string
  label: ReactNode
  content: ReactNode
}

export interface TabsProps {
  tabs: TabItem[]
  /** id of the tab selected on first render. Defaults to the first tab. */
  defaultTabId?: string
  /**
   * "automatic": selection follows focus as the user arrows through tabs.
   * "manual": arrowing only moves focus; Enter/Space selects.
   *
   * The APG allows both. Automatic is friendlier when revealing a panel is
   * cheap; manual is correct when each panel does expensive work on display.
   */
  activation?: 'automatic' | 'manual'
  /** Accessible name for the tablist (e.g. "Account settings"). */
  label: string
}

/**
 * Tabs — WAI-ARIA Authoring Practices "Tabs" pattern.
 *
 * The two things implementations most often get wrong, handled here:
 *
 *   1. Roving tabindex. Exactly one tab is in the Tab sequence
 *      (tabindex=0); the rest are tabindex=-1. So pressing Tab moves OUT of
 *      the tablist to the panel, and Left/Right move BETWEEN tabs. A tablist
 *      where every tab is a separate tab stop is a known anti-pattern.
 *
 *   2. The panel is focusable (tabindex=0) and labelled by its tab, so after
 *      selecting a tab the user can Tab once to reach the panel content even
 *      when the panel's first child isn't itself focusable.
 */
export function Tabs({
  tabs,
  defaultTabId,
  activation = 'automatic',
  label,
}: TabsProps) {
  const [selectedId, setSelectedId] = useState(defaultTabId ?? tabs[0]?.id)
  const baseId = useId()
  const tabRefs = useRef<Map<string, HTMLButtonElement>>(new Map())

  function focusTabAt(index: number) {
    const clamped = (index + tabs.length) % tabs.length
    const tab = tabs[clamped]
    if (!tab) return
    tabRefs.current.get(tab.id)?.focus()
    if (activation === 'automatic') setSelectedId(tab.id)
  }

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    switch (e.key) {
      case 'ArrowRight':
        e.preventDefault()
        focusTabAt(index + 1)
        break
      case 'ArrowLeft':
        e.preventDefault()
        focusTabAt(index - 1)
        break
      case 'Home':
        e.preventDefault()
        focusTabAt(0)
        break
      case 'End':
        e.preventDefault()
        focusTabAt(tabs.length - 1)
        break
      case 'Enter':
      case ' ':
        if (activation === 'manual') {
          e.preventDefault()
          setSelectedId(tabs[index]!.id)
        }
        break
    }
  }

  return (
    <div className="af-tabs">
      <div role="tablist" aria-label={label} className="af-tabs__list">
        {tabs.map((tab, index) => {
          const isSelected = tab.id === selectedId
          return (
            <button
              type="button"
              key={tab.id}
              id={`${baseId}-tab-${tab.id}`}
              role="tab"
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel-${tab.id}`}
              tabIndex={isSelected ? 0 : -1}
              className="af-tabs__tab"
              onClick={() => setSelectedId(tab.id)}
              onKeyDown={(e) => onKeyDown(e, index)}
              ref={(el) => {
                if (el) tabRefs.current.set(tab.id, el)
                else tabRefs.current.delete(tab.id)
              }}
            >
              {tab.label}
            </button>
          )
        })}
      </div>
      {tabs.map((tab) => {
        const isSelected = tab.id === selectedId
        return (
          <div
            key={tab.id}
            id={`${baseId}-panel-${tab.id}`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-${tab.id}`}
            tabIndex={0}
            hidden={!isSelected}
            className="af-tabs__panel"
          >
            {/* Render only the active panel's content to avoid hidden
                duplicate IDs and wasted work, but keep the wrapper present
                so aria-controls always resolves. */}
            {isSelected ? tab.content : null}
          </div>
        )
      })}
    </div>
  )
}
