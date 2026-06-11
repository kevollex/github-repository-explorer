import { describe, expect, it } from 'vitest'

import type { GitHubRepository } from '../types/github'
import {
  filterAndSortRepositories,
  getAvailableLanguages,
} from './repositoryFilters'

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


describe('getAvailableLanguages', () => {
  it('ignores null values', () => {
    const repositories = [
      createRepository({ id: 1, language: 'TypeScript' }),
      createRepository({ id: 2, language: null }),
    ]

    expect(getAvailableLanguages(repositories)).toEqual(['TypeScript'])
  })

  it('removes duplicates', () => {
    const repositories = [
      createRepository({ id: 1, language: 'TypeScript' }),
      createRepository({ id: 2, language: 'TypeScript' }),
    ]

    expect(getAvailableLanguages(repositories)).toEqual(['TypeScript'])
  })

  it('sorts alphabetically', () => {
    const repositories = [
      createRepository({ id: 1, language: 'Ruby' }),
      createRepository({ id: 2, language: 'JavaScript' }),
      createRepository({ id: 3, language: 'Go' }),
    ]

    expect(getAvailableLanguages(repositories)).toEqual([
      'Go',
      'JavaScript',
      'Ruby',
    ])
  })
})

describe('filterAndSortRepositories', () => {
  const repositories = [
    createRepository({
      id: 1,
      name: 'alpha-tools',
      description: 'GraphQL toolkit',
      language: 'TypeScript',
      stargazers_count: 4,
      updated_at: '2026-06-01T00:00:00Z',
    }),
    createRepository({
      id: 2,
      name: 'beta-api',
      description: 'REST client',
      language: 'JavaScript',
      stargazers_count: 12,
      updated_at: '2026-06-10T00:00:00Z',
    }),
    createRepository({
      id: 3,
      name: 'gamma-ui',
      description: null,
      language: 'TypeScript',
      stargazers_count: 8,
      updated_at: '2026-06-05T00:00:00Z',
    }),
  ]

  it('searches repository names case-insensitively', () => {
    expect(
      filterAndSortRepositories(repositories, 'BETA', '', 'updated').map(
        (repository) => repository.name,
      ),
    ).toEqual(['beta-api'])
  })

  it('searches descriptions case-insensitively', () => {
    expect(
      filterAndSortRepositories(repositories, 'graphql', '', 'updated').map(
        (repository) => repository.name,
      ),
    ).toEqual(['alpha-tools'])
  })

  it('supports null descriptions', () => {
    expect(
      filterAndSortRepositories(repositories, 'missing', '', 'updated'),
    ).toEqual([])
  })

  it('filters by exact language', () => {
    expect(
      filterAndSortRepositories(repositories, '', 'JavaScript', 'updated').map(
        (repository) => repository.name,
      ),
    ).toEqual(['beta-api'])
  })

  it('sorts updated repositories newest first', () => {
    expect(
      filterAndSortRepositories(repositories, '', '', 'updated').map(
        (repository) => repository.name,
      ),
    ).toEqual(['beta-api', 'gamma-ui', 'alpha-tools'])
  })

  it('sorts by highest star count first', () => {
    expect(
      filterAndSortRepositories(repositories, '', '', 'stars').map(
        (repository) => repository.name,
      ),
    ).toEqual(['beta-api', 'gamma-ui', 'alpha-tools'])
  })

  it('sorts names alphabetically', () => {
    expect(
      filterAndSortRepositories(repositories, '', '', 'name').map(
        (repository) => repository.name,
      ),
    ).toEqual(['alpha-tools', 'beta-api', 'gamma-ui'])
  })

  it('does not mutate the original array', () => {
    const input = [
      createRepository({ id: 1, name: 'zeta', updated_at: '2026-06-01T00:00:00Z' }),
      createRepository({ id: 2, name: 'alpha', updated_at: '2026-06-10T00:00:00Z' }),
    ]

    filterAndSortRepositories(input, '', '', 'name')

    expect(input.map((repository) => repository.name)).toEqual(['zeta', 'alpha'])
  })

  it('combines search, language filtering, and sorting', () => {
    expect(
      filterAndSortRepositories(repositories, 'a', 'TypeScript', 'stars').map(
        (repository) => repository.name,
      ),
    ).toEqual(['gamma-ui', 'alpha-tools'])
  })
})
