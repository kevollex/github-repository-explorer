import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import App from './App'

describe('App', () => {
  it('renders the initial repository explorer shell', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /github repository explorer/i,
      }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText(/github username/i)).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /explore repositories/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/search for a github profile to begin/i),
    ).toBeInTheDocument()
  })
})
