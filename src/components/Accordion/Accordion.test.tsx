import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import { Accordion, type AccordionItem } from './Accordion'

const items: AccordionItem[] = [
  { id: 'one', title: 'Section One', content: 'Content one' },
  { id: 'two', title: 'Section Two', content: 'Content two' },
  { id: 'three', title: 'Section Three', content: 'Content three' },
]

describe('Accordion', () => {
  it('renders each header as a button inside a heading at the requested level', () => {
    render(<Accordion items={items} headingLevel={2} />)
    const headings = screen.getAllByRole('heading', { level: 2 })
    expect(headings).toHaveLength(3)
    // The accessible name of the button is what AT announces.
    expect(
      screen.getByRole('button', { name: 'Section One' }),
    ).toBeInTheDocument()
  })

  it('starts collapsed and exposes aria-expanded=false', () => {
    render(<Accordion items={items} />)
    const trigger = screen.getByRole('button', { name: 'Section One' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('links each trigger to its panel via aria-controls and labels the region', () => {
    render(<Accordion items={items} defaultExpanded={['one']} />)
    const trigger = screen.getByRole('button', { name: 'Section One' })
    const panelId = trigger.getAttribute('aria-controls')
    const region = screen.getByRole('region', { name: 'Section One' })
    expect(region).toHaveAttribute('id', panelId)
    expect(region).toHaveAttribute('aria-labelledby', trigger.id)
  })

  it('toggles a panel open and closed on click', async () => {
    const user = userEvent.setup()
    render(<Accordion items={items} />)
    const trigger = screen.getByRole('button', { name: 'Section One' })

    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Content one')).toBeVisible()

    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('closes other panels in single-select mode', async () => {
    const user = userEvent.setup()
    render(<Accordion items={items} />)
    await user.click(screen.getByRole('button', { name: 'Section One' }))
    await user.click(screen.getByRole('button', { name: 'Section Two' }))

    expect(
      screen.getByRole('button', { name: 'Section One' }),
    ).toHaveAttribute('aria-expanded', 'false')
    expect(
      screen.getByRole('button', { name: 'Section Two' }),
    ).toHaveAttribute('aria-expanded', 'true')
  })

  it('keeps multiple panels open when allowMultiple is set', async () => {
    const user = userEvent.setup()
    render(<Accordion items={items} allowMultiple />)
    await user.click(screen.getByRole('button', { name: 'Section One' }))
    await user.click(screen.getByRole('button', { name: 'Section Two' }))

    expect(
      screen.getByRole('button', { name: 'Section One' }),
    ).toHaveAttribute('aria-expanded', 'true')
    expect(
      screen.getByRole('button', { name: 'Section Two' }),
    ).toHaveAttribute('aria-expanded', 'true')
  })

  it('moves focus between headers with arrow keys, wrapping at the ends', async () => {
    const user = userEvent.setup()
    render(<Accordion items={items} />)
    const first = screen.getByRole('button', { name: 'Section One' })
    const last = screen.getByRole('button', { name: 'Section Three' })

    first.focus()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('button', { name: 'Section Two' })).toHaveFocus()

    await user.keyboard('{End}')
    expect(last).toHaveFocus()

    // Wrap from last back to first.
    await user.keyboard('{ArrowDown}')
    expect(first).toHaveFocus()

    await user.keyboard('{Home}')
    expect(first).toHaveFocus()
    await user.keyboard('{ArrowUp}')
    expect(last).toHaveFocus()
  })
})
