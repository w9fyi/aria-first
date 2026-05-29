import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import { Tabs, type TabItem } from './Tabs'

const tabs: TabItem[] = [
  { id: 'a', label: 'First', content: 'Panel A' },
  { id: 'b', label: 'Second', content: 'Panel B' },
  { id: 'c', label: 'Third', content: 'Panel C' },
]

describe('Tabs', () => {
  it('exposes a labelled tablist with tab roles', () => {
    render(<Tabs tabs={tabs} label="Demo tabs" />)
    expect(
      screen.getByRole('tablist', { name: 'Demo tabs' }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('tab')).toHaveLength(3)
  })

  it('selects the first tab by default and shows its panel', () => {
    render(<Tabs tabs={tabs} label="Demo tabs" />)
    expect(screen.getByRole('tab', { name: 'First' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.getByRole('tabpanel', { name: 'First' })).toHaveTextContent(
      'Panel A',
    )
  })

  it('uses a roving tabindex: only the selected tab is in the tab order', () => {
    render(<Tabs tabs={tabs} label="Demo tabs" />)
    expect(screen.getByRole('tab', { name: 'First' })).toHaveAttribute(
      'tabindex',
      '0',
    )
    expect(screen.getByRole('tab', { name: 'Second' })).toHaveAttribute(
      'tabindex',
      '-1',
    )
  })

  it('links each tab to its panel via aria-controls', () => {
    render(<Tabs tabs={tabs} label="Demo tabs" />)
    const tab = screen.getByRole('tab', { name: 'First' })
    const panel = screen.getByRole('tabpanel', { name: 'First' })
    expect(tab.getAttribute('aria-controls')).toBe(panel.id)
    expect(panel).toHaveAttribute('aria-labelledby', tab.id)
  })

  it('automatic activation: arrow keys move focus and select', async () => {
    const user = userEvent.setup()
    render(<Tabs tabs={tabs} label="Demo tabs" />)
    screen.getByRole('tab', { name: 'First' }).focus()

    await user.keyboard('{ArrowRight}')
    const second = screen.getByRole('tab', { name: 'Second' })
    expect(second).toHaveFocus()
    expect(second).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel', { name: 'Second' })).toBeVisible()
  })

  it('wraps from last to first with ArrowRight', async () => {
    const user = userEvent.setup()
    render(<Tabs tabs={tabs} label="Demo tabs" />)
    screen.getByRole('tab', { name: 'Third' }).focus()
    // jump to end then wrap
    await user.keyboard('{End}')
    expect(screen.getByRole('tab', { name: 'Third' })).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'First' })).toHaveFocus()
  })

  it('manual activation: arrows move focus but do not select until Enter', async () => {
    const user = userEvent.setup()
    render(<Tabs tabs={tabs} label="Demo tabs" activation="manual" />)
    screen.getByRole('tab', { name: 'First' }).focus()

    await user.keyboard('{ArrowRight}')
    const second = screen.getByRole('tab', { name: 'Second' })
    expect(second).toHaveFocus()
    // focus moved, selection has NOT
    expect(second).toHaveAttribute('aria-selected', 'false')
    expect(screen.getByRole('tab', { name: 'First' })).toHaveAttribute(
      'aria-selected',
      'true',
    )

    await user.keyboard('{Enter}')
    expect(second).toHaveAttribute('aria-selected', 'true')
  })

  it('selects on click', async () => {
    const user = userEvent.setup()
    render(<Tabs tabs={tabs} label="Demo tabs" />)
    await user.click(screen.getByRole('tab', { name: 'Third' }))
    expect(screen.getByRole('tabpanel', { name: 'Third' })).toHaveTextContent(
      'Panel C',
    )
  })
})
