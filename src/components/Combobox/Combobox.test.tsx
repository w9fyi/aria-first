import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import { Combobox, type ComboboxOption } from './Combobox'

const options: ComboboxOption[] = [
  { value: 'au', label: 'Austin' },
  { value: 'bo', label: 'Boston' },
  { value: 'ch', label: 'Chicago' },
  { value: 'da', label: 'Dallas' },
]

describe('Combobox', () => {
  it('exposes a labelled combobox input that is collapsed initially', () => {
    render(<Combobox label="City" options={options} />)
    const input = screen.getByRole('combobox', { name: 'City' })
    expect(input).toHaveAttribute('aria-expanded', 'false')
    expect(input).toHaveAttribute('aria-autocomplete', 'list')
    expect(input.getAttribute('aria-controls')).toBeTruthy()
  })

  it('opens the listbox on focus and lists all options', async () => {
    const user = userEvent.setup()
    render(<Combobox label="City" options={options} />)
    await user.click(screen.getByRole('combobox'))
    expect(screen.getByRole('combobox')).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    expect(screen.getAllByRole('option')).toHaveLength(4)
  })

  it('filters options as the user types', async () => {
    const user = userEvent.setup()
    render(<Combobox label="City" options={options} />)
    await user.click(screen.getByRole('combobox'))
    await user.keyboard('os') // matches Boston
    const opts = screen.getAllByRole('option')
    expect(opts).toHaveLength(1)
    expect(opts[0]).toHaveTextContent('Boston')
  })

  it('keeps DOM focus on the input and tracks the active option via aria-activedescendant', async () => {
    const user = userEvent.setup()
    render(<Combobox label="City" options={options} />)
    const input = screen.getByRole('combobox')
    await user.click(input)
    await user.keyboard('{ArrowDown}')

    // Focus must remain on the input, never move into the listbox.
    expect(input).toHaveFocus()
    const activeId = input.getAttribute('aria-activedescendant')
    expect(activeId).toBeTruthy()
    const active = document.getElementById(activeId!)
    expect(active).toHaveTextContent('Austin')
    expect(active).toHaveAttribute('aria-selected', 'true')
  })

  it('moves the active option with arrow keys and wraps around', async () => {
    const user = userEvent.setup()
    render(<Combobox label="City" options={options} />)
    const input = screen.getByRole('combobox')
    await user.click(input)
    await user.keyboard('{ArrowUp}') // opens to last option
    let activeId = input.getAttribute('aria-activedescendant')!
    expect(document.getElementById(activeId)).toHaveTextContent('Dallas')

    await user.keyboard('{ArrowDown}') // wraps to first
    activeId = input.getAttribute('aria-activedescendant')!
    expect(document.getElementById(activeId)).toHaveTextContent('Austin')
  })

  it('selects the active option on Enter and collapses', async () => {
    const user = userEvent.setup()
    render(<Combobox label="City" options={options} />)
    const input = screen.getByRole('combobox') as HTMLInputElement
    await user.click(input)
    await user.keyboard('{ArrowDown}{ArrowDown}') // Boston
    await user.keyboard('{Enter}')

    expect(input).toHaveAttribute('aria-expanded', 'false')
    expect(input.value).toBe('Boston')
  })

  it('selects an option on click', async () => {
    const user = userEvent.setup()
    render(<Combobox label="City" options={options} />)
    const input = screen.getByRole('combobox') as HTMLInputElement
    await user.click(input)
    const listbox = screen.getByRole('listbox')
    await user.click(within(listbox).getByText('Chicago'))
    expect(input.value).toBe('Chicago')
    expect(input).toHaveAttribute('aria-expanded', 'false')
  })

  it('closes on Escape without selecting', async () => {
    const user = userEvent.setup()
    render(<Combobox label="City" options={options} />)
    const input = screen.getByRole('combobox') as HTMLInputElement
    await user.click(input)
    await user.keyboard('{ArrowDown}{Escape}')
    expect(input).toHaveAttribute('aria-expanded', 'false')
    expect(input.value).toBe('')
  })

  it('announces the result count in a polite live region', async () => {
    const user = userEvent.setup()
    render(<Combobox label="City" options={options} />)
    await user.click(screen.getByRole('combobox'))
    await user.keyboard('a') // Austin, Chicago, Dallas contain "a"
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('3 results available'),
    )
  })

  it('shows a no-matches message when nothing matches', async () => {
    const user = userEvent.setup()
    render(<Combobox label="City" options={options} />)
    await user.click(screen.getByRole('combobox'))
    await user.keyboard('zzz')
    expect(screen.getByText('No matches')).toBeInTheDocument()
  })
})
