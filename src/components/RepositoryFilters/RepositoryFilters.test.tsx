import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { RepositoryFilters } from './RepositoryFilters'

function renderFilters(overrides = {}) {
  const props = {
    searchTerm: '',
    selectedLanguage: '',
    sortOption: 'updated' as const,
    languages: ['JavaScript', 'TypeScript'],
    onSearchTermChange: vi.fn(),
    onLanguageChange: vi.fn(),
    onSortOptionChange: vi.fn(),
    onClearFilters: vi.fn(),
    ...overrides,
  }

  render(<RepositoryFilters {...props} />)

  return props
}

describe('RepositoryFilters', () => {
  it('renders visible labels', () => {
    renderFilters()

    expect(screen.getByLabelText('Search repositories')).toBeInTheDocument()
    expect(screen.getByLabelText('Language')).toBeInTheDocument()
    expect(screen.getByLabelText('Sort by')).toBeInTheDocument()
  })

  it('renders available language options', () => {
    renderFilters()

    expect(screen.getByRole('option', { name: 'All languages' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'JavaScript' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'TypeScript' })).toBeInTheDocument()
  })

  it('calls back when search text changes', async () => {
    const user = userEvent.setup()
    const props = renderFilters({ searchTerm: 'ap' })

    await user.type(screen.getByLabelText('Search repositories'), 'i')

    expect(props.onSearchTermChange).toHaveBeenCalledWith('api')
  })

  it('calls back when language changes', async () => {
    const user = userEvent.setup()
    const props = renderFilters()

    await user.selectOptions(screen.getByLabelText('Language'), 'TypeScript')

    expect(props.onLanguageChange).toHaveBeenCalledWith('TypeScript')
  })

  it('calls back when sorting changes', async () => {
    const user = userEvent.setup()
    const props = renderFilters()

    await user.selectOptions(screen.getByLabelText('Sort by'), 'stars')

    expect(props.onSortOptionChange).toHaveBeenCalledWith('stars')
  })

  it('calls back when clear filters is clicked', async () => {
    const user = userEvent.setup()
    const props = renderFilters({ searchTerm: 'api' })

    await user.click(screen.getByRole('button', { name: 'Clear filters' }))

    expect(props.onClearFilters).toHaveBeenCalledTimes(1)
  })

  it('disables clear filters when all filters are defaults', () => {
    renderFilters()

    expect(screen.getByRole('button', { name: 'Clear filters' })).toBeDisabled()
  })
})
