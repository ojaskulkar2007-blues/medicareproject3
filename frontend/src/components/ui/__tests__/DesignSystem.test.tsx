import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { DesignSystemPage } from '@/pages/DesignSystemPage'

describe('Phase 2 Design System', () => {
  it('renders design system typography, tokens, safety banner, and visual component', () => {
    render(
      <MemoryRouter>
        <DesignSystemPage />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { name: /Premium Clinical Intelligence Design System/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/Midnight Navy/i)).toBeInTheDocument()
    expect(screen.getByText(/Royal Cobalt/i)).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(/Immediate Medical Attention Notice/i)
  })
})
