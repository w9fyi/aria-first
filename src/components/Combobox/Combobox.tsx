import {
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import './Combobox.css'

export interface ComboboxOption {
  value: string
  label: string
}

export interface ComboboxProps {
  label: string
  options: ComboboxOption[]
  /** Controlled selected value, if you want to own state. */
  value?: string
  onChange?: (value: string) => void
  placeholder?: string
}

/**
 * Combobox — WAI-ARIA Authoring Practices "Editable Combobox with List
 * Autocomplete". This is the most error-prone ARIA pattern; the rules that
 * matter most:
 *
 *   1. DOM FOCUS NEVER LEAVES THE INPUT. The highlighted option is tracked
 *      with `aria-activedescendant` pointing at the option's id. Moving real
 *      focus into the listbox (the instinctive approach) breaks typing and is
 *      the #1 broken-combobox bug. Arrow keys change which option is
 *      "active" (visually highlighted, aria-activedescendant) while the
 *      caret stays in the input.
 *
 *   2. role="combobox" goes on the INPUT, not a wrapper, and carries
 *      aria-expanded, aria-controls (-> listbox id) and
 *      aria-autocomplete="list".
 *
 *   3. Each option is role="option" with a stable id and aria-selected on the
 *      active one. The listbox is aria-hidden/removed when collapsed.
 *
 *   4. A polite live region announces the result count as the user filters,
 *      so a screen-reader user knows the list changed under them.
 */
export function Combobox({
  label,
  options,
  value: controlledValue,
  onChange,
  placeholder,
}: ComboboxProps) {
  const [internalValue, setInternalValue] = useState('')
  const value = controlledValue ?? internalValue
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const baseId = useId()
  const listboxId = `${baseId}-listbox`

  const filtered = useMemo(() => {
    const q = (isOpen ? query : '').trim().toLowerCase()
    if (!q) return options
    return options.filter((o) => o.label.toLowerCase().includes(q))
  }, [options, query, isOpen])

  function commit(option: ComboboxOption) {
    if (controlledValue === undefined) setInternalValue(option.value)
    onChange?.(option.value)
    setIsOpen(false)
    setActiveIndex(-1)
    setQuery('')
  }

  function open() {
    if (!isOpen) {
      setIsOpen(true)
      setQuery('')
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        open()
        // From "no active option" (-1) go to the first; otherwise advance,
        // wrapping past the last back to the first.
        setActiveIndex((i) => (i < 0 ? 0 : (i + 1) % filtered.length))
        break
      case 'ArrowUp':
        e.preventDefault()
        open()
        // From "no active option" or the first, wrap to the last.
        setActiveIndex((i) => (i <= 0 ? filtered.length - 1 : i - 1))
        break
      case 'Enter':
        if (isOpen && activeIndex >= 0 && filtered[activeIndex]) {
          e.preventDefault()
          commit(filtered[activeIndex]!)
        }
        break
      case 'Escape':
        e.preventDefault()
        setIsOpen(false)
        setActiveIndex(-1)
        setQuery('')
        break
      case 'Home':
        if (isOpen) {
          e.preventDefault()
          setActiveIndex(0)
        }
        break
      case 'End':
        if (isOpen) {
          e.preventDefault()
          setActiveIndex(filtered.length - 1)
        }
        break
    }
  }

  const activeOptionId =
    isOpen && activeIndex >= 0 && filtered[activeIndex]
      ? `${baseId}-opt-${filtered[activeIndex]!.value}`
      : undefined

  const selectedLabel = options.find((o) => o.value === value)?.label ?? ''

  return (
    <div className="af-combobox">
      <label htmlFor={`${baseId}-input`} className="af-combobox__label">
        {label}
      </label>
      <div className="af-combobox__field">
        <input
          ref={inputRef}
          id={`${baseId}-input`}
          className="af-combobox__input"
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeOptionId}
          autoComplete="off"
          placeholder={placeholder}
          // While open the input reflects the live query; while closed it
          // shows the committed selection's label.
          value={isOpen ? query : selectedLabel}
          onChange={(e) => {
            setQuery(e.target.value)
            setIsOpen(true)
            setActiveIndex(-1)
          }}
          onKeyDown={onKeyDown}
          onFocus={open}
          onBlur={() => {
            // Defer so a click on an option registers before we close.
            window.setTimeout(() => setIsOpen(false), 0)
          }}
        />
        <button
          type="button"
          className="af-combobox__toggle"
          tabIndex={-1}
          aria-label={isOpen ? 'Close suggestions' : 'Show suggestions'}
          onClick={() => {
            setIsOpen((o) => !o)
            inputRef.current?.focus()
          }}
        >
          <span aria-hidden="true">▾</span>
        </button>
      </div>

      <ul
        id={listboxId}
        role="listbox"
        aria-label={label}
        className="af-combobox__listbox"
        hidden={!isOpen}
      >
        {filtered.map((option, index) => {
          const optionId = `${baseId}-opt-${option.value}`
          const isActive = index === activeIndex
          return (
            <li
              key={option.value}
              id={optionId}
              role="option"
              aria-selected={isActive}
              className={
                'af-combobox__option' +
                (isActive ? ' af-combobox__option--active' : '')
              }
              // Use mousedown, not click: it fires before the input's blur,
              // so we can commit before the deferred close runs.
              onMouseDown={(e) => {
                e.preventDefault()
                commit(option)
              }}
            >
              {option.label}
            </li>
          )
        })}
        {filtered.length === 0 && (
          <li role="option" aria-disabled="true" className="af-combobox__empty">
            No matches
          </li>
        )}
      </ul>

      {/* Polite result-count announcement while filtering. */}
      <div className="visually-hidden" role="status" aria-live="polite">
        {isOpen
          ? `${filtered.length} ${
              filtered.length === 1 ? 'result' : 'results'
            } available`
          : ''}
      </div>
    </div>
  )
}
