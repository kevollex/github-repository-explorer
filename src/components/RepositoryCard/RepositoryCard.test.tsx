import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import type { GitHubRepository } from '../../types/github'
import { RepositoryCard } from './RepositoryCard'

function createRepository(
  overrides: Partial<GitHubRepository>,
): GitHubRepository {
  return {
    id: 1,
    name: 'alpha',
    html_url: 'https://github.com/octocat/alpha',
    description: 'Alpha repository',
    language: 'TypeScript',
    stargazers_count: 1,
    forks_count: 1,
    updated_at: '2026-06-01T00:00:00Z',
    ...overrides,
  }
}


describe('RepositoryCard', () => {
  it('renders repository details', () => {
    render(<RepositoryCard repository={createRepository({})} />)

    expect(screen.getByRole('heading', { name: 'alpha' })).toBeInTheDocument()
    expect(screen.getByText('Alpha repository')).toBeInTheDocument()
    expect(screen.getByText('TypeScript')).toBeInTheDocument()
    expect(screen.getByLabelText('1 stars')).toBeInTheDocument()
    expect(screen.getByLabelText('1 forks')).toBeInTheDocument()
    expect(screen.getByText('Updated Jun 1, 2026')).toBeInTheDocument()
  })

  it('renders missing description and language fallbacks', () => {
    render(
      <RepositoryCard
        repository={createRepository({ description: null, language: null })}
      />,
    )

    expect(
      screen.getByText('No repository description available.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Not specified')).toBeInTheDocument()
  })

  it('renders external repository link attributes', () => {
    render(<RepositoryCard repository={createRepository({})} />)

    const link = screen.getByRole('link', { name: 'View repository' })

    expect(link).toHaveAttribute('href', 'https://github.com/octocat/alpha')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noreferrer')
  })
})
