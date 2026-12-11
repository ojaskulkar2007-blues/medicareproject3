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
      screen.getByRole('heading', { name: /Cinematic Medical AI Design System/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/Primary Canvas/i)).toBeInTheDocument()
    expect(screen.getByText('#36D6C0')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(/Immediate Medical Attention Notice/i)
  })
})
