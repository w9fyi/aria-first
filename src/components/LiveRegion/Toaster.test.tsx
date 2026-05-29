import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import { LiveRegionProvider } from './LiveRegion'
import { Toaster, useToast } from './Toaster'

function Harness() {
  const toast = useToast()
  return (
    <button type="button" onClick={() => toast('File uploaded')}>
      show toast
    </button>
  )
}

function renderWithToaster() {
  return render(
    <LiveRegionProvider>
      <Toaster>
        <Harness />
      </Toaster>
    </LiveRegionProvider>,
  )
}

describe('Toaster', () => {
  it('shows a visible toast and announces it via the live region', async () => {
    const user = userEvent.setup()
    renderWithToaster()
    await user.click(screen.getByRole('button', { name: 'show toast' }))

    // Visible, in the Notifications region.
    const region = screen.getByRole('region', { name: 'Notifications' })
    expect(region).toHaveTextContent('File uploaded')

    // Also announced (polite region populates after the rAF tick).
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('File uploaded'),
    )
  })

  it('gives the dismiss button a descriptive accessible name', async () => {
    const user = userEvent.setup()
    renderWithToaster()
    await user.click(screen.getByRole('button', { name: 'show toast' }))
    expect(
      screen.getByRole('button', {
        name: 'Dismiss notification: File uploaded',
      }),
    ).toBeInTheDocument()
  })

  it('removes the toast when dismissed', async () => {
    const user = userEvent.setup()
    renderWithToaster()
    await user.click(screen.getByRole('button', { name: 'show toast' }))
    await user.click(
      screen.getByRole('button', { name: /Dismiss notification/ }),
    )
    expect(
      screen.getByRole('region', { name: 'Notifications' }),
    ).not.toHaveTextContent('File uploaded')
  })
})
