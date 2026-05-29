import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import { LiveRegionProvider, useAnnounce } from './LiveRegion'

function Harness() {
  const announce = useAnnounce()
  return (
    <>
      <button type="button" onClick={() => announce('Saved')}>
        polite
      </button>
      <button
        type="button"
        onClick={() => announce('Error!', { politeness: 'assertive' })}
      >
        assertive
      </button>
    </>
  )
}

describe('LiveRegion', () => {
  it('renders persistent, empty polite and assertive regions on mount', () => {
    render(
      <LiveRegionProvider>
        <span />
      </LiveRegionProvider>,
    )
    const polite = screen.getByRole('status')
    const alert = screen.getByRole('alert')
    expect(polite).toHaveAttribute('aria-live', 'polite')
    expect(polite).toHaveAttribute('aria-atomic', 'true')
    expect(polite).toHaveTextContent('')
    expect(alert).toHaveAttribute('aria-live', 'assertive')
    expect(alert).toHaveTextContent('')
  })

  it('announces polite messages into the status region', async () => {
    const user = userEvent.setup()
    render(
      <LiveRegionProvider>
        <Harness />
      </LiveRegionProvider>,
    )
    await user.click(screen.getByRole('button', { name: 'polite' }))
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('Saved'),
    )
    // Urgent region stays empty.
    expect(screen.getByRole('alert')).toHaveTextContent('')
  })

  it('routes assertive messages into the alert region', async () => {
    const user = userEvent.setup()
    render(
      <LiveRegionProvider>
        <Harness />
      </LiveRegionProvider>,
    )
    await user.click(screen.getByRole('button', { name: 'assertive' }))
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent('Error!'),
    )
    expect(screen.getByRole('status')).toHaveTextContent('')
  })

  it('throws if useAnnounce is used outside a provider', () => {
    function Bad() {
      useAnnounce()
      return null
    }
    // Suppress the expected React error boundary console noise.
    expect(() => render(<Bad />)).toThrow(/LiveRegionProvider/)
  })
})
