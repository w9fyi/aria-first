import { useState } from 'react'
import {
  Accordion,
  Combobox,
  Dialog,
  LiveRegionProvider,
  Tabs,
  Toaster,
  useToast,
} from './components'
import { DemoSection } from './demo/DemoSection'
import './demo/demo.css'

const APG = 'https://www.w3.org/WAI/ARIA/apg/patterns'

function AccordionDemo() {
  return (
    <DemoSection
      title="Accordion"
      patternUrl={`${APG}/accordion/`}
      intro="Stacked sections that expand and collapse. Each header is a real button inside a heading, so you can navigate the whole accordion by heading alone."
      notes={[
        {
          action: 'Navigate by heading (VO-U then arrow keys)',
          announces: '"Shipping, heading level 3" — every section title is a heading',
        },
        {
          action: 'Land on a collapsed header',
          announces: '"Shipping, collapsed, button"',
        },
        {
          action: 'Press Space or Enter to open',
          announces: '"Shipping, expanded" — the same button, state changed',
        },
        {
          action: 'Press Down arrow on a header',
          announces: 'Moves to the next header without leaving the accordion',
        },
      ]}
    >
      <Accordion
        items={[
          {
            id: 'shipping',
            title: 'Shipping',
            content:
              'Orders ship within two business days. Tracking is emailed when your label is created.',
          },
          {
            id: 'returns',
            title: 'Returns',
            content:
              'Return any item within 30 days for a full refund, no questions asked.',
          },
          {
            id: 'warranty',
            title: 'Warranty',
            content: 'Every product carries a two-year limited warranty.',
          },
        ]}
      />
    </DemoSection>
  )
}

function TabsDemo() {
  return (
    <DemoSection
      title="Tabs"
      patternUrl={`${APG}/tabs/`}
      intro="A single tab is in the Tab key order; Left and Right arrows move between tabs. This is the roving-tabindex pattern that keeps the keyboard model predictable."
      notes={[
        {
          action: 'Tab into the tablist',
          announces: '"Overview, selected, tab, 1 of 3"',
        },
        {
          action: 'Press Right arrow',
          announces: '"Pricing, selected, tab, 2 of 3" and its panel updates',
        },
        {
          action: 'Press Tab again',
          announces: 'Moves OUT of the tablist into the panel, not to the next tab',
        },
      ]}
    >
      <Tabs
        label="Product information"
        tabs={[
          {
            id: 'overview',
            label: 'Overview',
            content: 'A high-level summary of the product and who it is for.',
          },
          {
            id: 'pricing',
            label: 'Pricing',
            content: 'Simple, flat pricing with no per-seat surprises.',
          },
          {
            id: 'support',
            label: 'Support',
            content: 'Email and chat support, with a 24-hour response target.',
          },
        ]}
      />
    </DemoSection>
  )
}

function ToastDemoControls() {
  const toast = useToast()
  return (
    <div className="demo-buttons">
      <button
        type="button"
        className="demo-btn"
        onClick={() => toast('Changes saved', { durationMs: 4000 })}
      >
        Save (polite)
      </button>
      <button
        type="button"
        className="demo-btn demo-btn--danger"
        onClick={() =>
          toast('Upload failed — check your connection', {
            politeness: 'assertive',
          })
        }
      >
        Trigger error (assertive)
      </button>
    </div>
  )
}

function LiveRegionDemo() {
  return (
    <DemoSection
      title="Live Region & Toasts"
      patternUrl="https://www.w3.org/WAI/ARIA/apg/practices/live-regions/"
      intro="Transient messages that are both seen and heard. A single persistent live region does the announcing; the visible toast is a presentational mirror, so nothing is announced twice or missed."
      notes={[
        {
          action: 'Press Save',
          announces: '"Changes saved" — spoken after the current phrase (polite)',
        },
        {
          action: 'Press Trigger error',
          announces:
            '"Upload failed, check your connection" — interrupts immediately (assertive)',
        },
        {
          action: 'Tab to a toast',
          announces: '"Dismiss notification: Changes saved, button"',
        },
      ]}
    >
      <ToastDemoControls />
    </DemoSection>
  )
}

function DialogDemo() {
  const [open, setOpen] = useState(false)
  return (
    <DemoSection
      title="Modal Dialog"
      patternUrl={`${APG}/dialog-modal/`}
      intro="Opening the dialog moves focus inside it, traps Tab within it, closes on Escape, and returns focus to the button that opened it. The page behind is inert."
      notes={[
        {
          action: 'Press Open dialog',
          announces: '"Confirm action, dialog" and focus lands inside',
        },
        {
          action: 'Tab to the end and press Tab again',
          announces: 'Focus wraps back to the first control, never escaping',
        },
        {
          action: 'Press Escape',
          announces: 'Dialog closes; focus returns to "Open dialog"',
        },
      ]}
    >
      <button
        type="button"
        className="demo-btn"
        onClick={() => setOpen(true)}
      >
        Open dialog
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Confirm action"
        description="This will permanently delete the selected items."
      >
        <p>Are you sure you want to continue?</p>
        <div className="demo-buttons">
          <button
            type="button"
            className="demo-btn demo-btn--danger"
            onClick={() => setOpen(false)}
          >
            Delete
          </button>
          <button
            type="button"
            className="demo-btn"
            onClick={() => setOpen(false)}
          >
            Cancel
          </button>
        </div>
      </Dialog>
    </DemoSection>
  )
}

function ComboboxDemo() {
  return (
    <DemoSection
      title="Combobox"
      patternUrl={`${APG}/combobox/`}
      intro="An editable text box with a filtered list of suggestions. Focus never leaves the input; the highlighted option is tracked with aria-activedescendant. The result count is announced as you type."
      notes={[
        {
          action: 'Focus the input',
          announces: '"City, combobox, expanded" with the list available',
        },
        {
          action: 'Type a few letters',
          announces: '"3 results available" from the live region',
        },
        {
          action: 'Press Down arrow',
          announces: '"Austin, selected, 1 of 3" while the caret stays in the box',
        },
        {
          action: 'Press Enter',
          announces: 'The option fills the input and the list collapses',
        },
      ]}
    >
      <Combobox
        label="City"
        placeholder="Start typing a city…"
        options={[
          { value: 'austin', label: 'Austin' },
          { value: 'boston', label: 'Boston' },
          { value: 'chicago', label: 'Chicago' },
          { value: 'dallas', label: 'Dallas' },
          { value: 'denver', label: 'Denver' },
          { value: 'seattle', label: 'Seattle' },
        ]}
      />
    </DemoSection>
  )
}

export default function App() {
  return (
    <LiveRegionProvider>
      <Toaster>
        <a className="skip-link" href="#main">
          Skip to main content
        </a>
        <header className="site-header">
          <div className="site-header__inner">
            <p className="site-header__eyebrow">aria-first</p>
            <h1>Accessible React components, built and tested by ear</h1>
            <p className="site-header__lede">
              Five of the hardest WAI-ARIA patterns to get right — accordion,
              tabs, live regions, modal dialog, and combobox. Each one is
              keyboard-complete, screen-reader-verified, and documented with
              what assistive technology actually announces. Built by a blind
              software engineer who uses a screen reader every day.
            </p>
          </div>
        </header>
        <main id="main" className="site-main">
          <AccordionDemo />
          <TabsDemo />
          <LiveRegionDemo />
          <DialogDemo />
          <ComboboxDemo />
        </main>
        <footer className="site-footer">
          <p>
            Source on{' '}
            <a
              href="https://github.com/w9fyi/aria-first"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            . Read{' '}
            <a
              href="https://github.com/w9fyi/aria-first/blob/main/WHY.md"
              rel="noopener noreferrer"
            >
              why this exists
            </a>
            .
          </p>
        </footer>
      </Toaster>
    </LiveRegionProvider>
  )
}
