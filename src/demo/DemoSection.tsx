import { useId, type ReactNode } from 'react'

export interface ScreenReaderNote {
  /** A user action, e.g. "Tab to the first header". */
  action: string
  /** What a screen reader announces in response. */
  announces: string
}

export interface DemoSectionProps {
  title: string
  /** APG pattern name, linked for reference. */
  patternUrl: string
  intro: ReactNode
  children: ReactNode
  notes: ScreenReaderNote[]
}

/**
 * A single component showcase: heading, live demo, and a table of what a
 * screen reader actually announces — the part sighted demos always omit.
 */
export function DemoSection({
  title,
  patternUrl,
  intro,
  children,
  notes,
}: DemoSectionProps) {
  const headingId = useId()
  return (
    <section aria-labelledby={headingId} className="demo-section">
      <h2 id={headingId}>{title}</h2>
      <p className="demo-section__intro">{intro}</p>
      <div className="demo-section__stage">{children}</div>

      <details className="demo-section__notes">
        <summary>What a screen reader announces</summary>
        <table>
          <caption className="visually-hidden">
            Keyboard actions and the resulting screen reader announcements for
            the {title} component
          </caption>
          <thead>
            <tr>
              <th scope="col">You do this</th>
              <th scope="col">You hear this</th>
            </tr>
          </thead>
          <tbody>
            {notes.map((note, i) => (
              <tr key={i}>
                <td>{note.action}</td>
                <td>{note.announces}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="demo-section__pattern">
          Based on the WAI-ARIA Authoring Practices{' '}
          <a href={patternUrl} rel="noopener noreferrer">
            {title} pattern
          </a>
          .
        </p>
      </details>
    </section>
  )
}
