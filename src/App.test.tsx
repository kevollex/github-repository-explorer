import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import App from './App'
import { GitHubApiError, fetchGitHubRepositories } from './api/githubApi'
import type { GitHubRepository } from './types/github'

vi.mock('./api/githubApi', async () => {
  const actual =
    await vi.importActual<typeof import('./api/githubApi')>('./api/githubApi')

  return {
    ...actual,
    fetchGitHubRepositories: vi.fn(),
  }
})

const fetchGitHubRepositoriesMock = vi.mocked(fetchGitHubRepositories)

const repositories: GitHubRepository[] = [
  {
    id: 1,
    name: 'alpha-tools',
    html_url: 'https://github.com/octocat/alpha-tools',
    description: 'Dashboard utilities',
    language: 'TypeScript',
    stargazers_count: 20,
    forks_count: 4,
    updated_at: '2026-06-01T00:00:00Z',
  },
  {
    id: 2,
    name: 'api-client',
    html_url: 'https://github.com/octocat/api-client',
    description: 'REST API client',
    language: 'JavaScript',
    stargazers_count: 5,
    forks_count: 2,
    updated_at: '2026-06-08T00:00:00Z',
  },
  {
    id: 3,
    name: 'zeta-updated',
    html_url: 'https://github.com/octocat/zeta-updated',
    description: null,
    language: 'TypeScript',
    stargazers_count: 10,
    forks_count: 1,
    updated_at: '2026-06-11T00:00:00Z',
  },
]

function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((nextResolve) => {
    resolve = nextResolve
  })

  return { promise, resolve }
}

async function searchForOctocat(user = userEvent.setup()) {
  render(<App />)

  await user.type(screen.getByLabelText(/github username/i), 'octocat')
  await user.click(screen.getByRole('button', { name: /explore repositories/i }))

  return user
}

function visibleRepositoryNames() {
  return screen
    .getAllByRole('article')
    .map((article) => article.querySelector('h3')?.textContent)
}

describe('App', () => {
  beforeEach(() => {
    fetchGitHubRepositoriesMock.mockReset()
  })

  it('renders the initial state', () => {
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

  it('renders successful repository results as cards', async () => {
    fetchGitHubRepositoriesMock.mockResolvedValue(repositories)

    await searchForOctocat()

    expect(
      await screen.findByRole('heading', {
        name: /octocat has 3 public repositories/i,
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('Showing 3 repositories')).toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'alpha-tools' })).toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'api-client' })).toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'zeta-updated' })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'View repository' })).toHaveLength(3)
  })

  it('renders the loading state', async () => {
    const request = deferred<GitHubRepository[]>()
    fetchGitHubRepositoriesMock.mockReturnValue(request.promise)
    const user = userEvent.setup()

    render(<App />)

    await user.type(screen.getByLabelText(/github username/i), 'octocat')
    await user.click(screen.getByRole('button', { name: /explore repositories/i }))

    expect(screen.getByRole('status')).toHaveTextContent(/loading repositories/i)

    request.resolve([])
  })

  it('renders the empty repository state', async () => {
    fetchGitHubRepositoriesMock.mockResolvedValue([])

    await searchForOctocat()

    expect(
      await screen.findByText(
        /this profile does not have public repositories to display/i,
      ),
    ).toBeInTheDocument()
  })

  it('narrows results with local repository name search', async () => {
    fetchGitHubRepositoriesMock.mockResolvedValue(repositories)
    const user = await searchForOctocat()
    await screen.findByRole('article', { name: 'alpha-tools' })

    await user.type(screen.getByLabelText('Search repositories'), 'api')

    expect(screen.getByText('Showing 1 of 3 repositories')).toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'api-client' })).toBeInTheDocument()
    expect(screen.queryByRole('article', { name: 'alpha-tools' })).not.toBeInTheDocument()
  })

  it('narrows results with local description search', async () => {
    fetchGitHubRepositoriesMock.mockResolvedValue(repositories)
    const user = await searchForOctocat()
    await screen.findByRole('article', { name: 'alpha-tools' })

    await user.type(screen.getByLabelText('Search repositories'), 'dashboard')

    expect(screen.getByRole('article', { name: 'alpha-tools' })).toBeInTheDocument()
    expect(screen.queryByRole('article', { name: 'api-client' })).not.toBeInTheDocument()
  })

  it('narrows results with local language filtering', async () => {
    fetchGitHubRepositoriesMock.mockResolvedValue(repositories)
    const user = await searchForOctocat()
    await screen.findByRole('article', { name: 'alpha-tools' })

    await user.selectOptions(screen.getByLabelText('Language'), 'JavaScript')

    expect(screen.getByText('Showing 1 of 3 repositories')).toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'api-client' })).toBeInTheDocument()
    expect(screen.queryByRole('article', { name: 'zeta-updated' })).not.toBeInTheDocument()
  })

  it('sorts visible repositories by star count', async () => {
    fetchGitHubRepositoriesMock.mockResolvedValue(repositories)
    const user = await searchForOctocat()
    await screen.findByRole('article', { name: 'alpha-tools' })

    await user.selectOptions(screen.getByLabelText('Sort by'), 'stars')

    expect(visibleRepositoryNames()).toEqual([
      'alpha-tools',
      'zeta-updated',
      'api-client',
    ])
  })

  it('clears filters and restores results', async () => {
    fetchGitHubRepositoriesMock.mockResolvedValue(repositories)
    const user = await searchForOctocat()
    await screen.findByRole('article', { name: 'alpha-tools' })

    await user.type(screen.getByLabelText('Search repositories'), 'api')
    await user.click(screen.getByRole('button', { name: 'Clear filters' }))

    expect(screen.getByText('Showing 3 repositories')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(3)
  })

  it('shows a no-match filter state', async () => {
    fetchGitHubRepositoriesMock.mockResolvedValue(repositories)
    const user = await searchForOctocat()
    await screen.findByRole('article', { name: 'alpha-tools' })

    await user.type(screen.getByLabelText('Search repositories'), 'does-not-match')

    expect(
      screen.getByRole('heading', { name: 'No repositories match your filters.' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/adjust your search or clear the filters/i),
    ).toBeInTheDocument()
  })

  it('clears filters from the no-match state', async () => {
    fetchGitHubRepositoriesMock.mockResolvedValue(repositories)
    const user = await searchForOctocat()
    await screen.findByRole('article', { name: 'alpha-tools' })

    await user.type(screen.getByLabelText('Search repositories'), 'does-not-match')
    await user.click(screen.getAllByRole('button', { name: 'Clear filters' })[1])

    expect(screen.getByText('Showing 3 repositories')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(3)
  })

  it('does not trigger additional API requests for local filter changes', async () => {
    fetchGitHubRepositoriesMock.mockResolvedValue(repositories)
    const user = await searchForOctocat()
    await screen.findByRole('article', { name: 'alpha-tools' })

    await user.type(screen.getByLabelText('Search repositories'), 'api')
    await user.selectOptions(screen.getByLabelText('Language'), 'JavaScript')
    await user.selectOptions(screen.getByLabelText('Sort by'), 'stars')

    expect(fetchGitHubRepositoriesMock).toHaveBeenCalledTimes(1)
  })

  it('renders the not-found error and updates terminal metadata', async () => {
    fetchGitHubRepositoriesMock.mockResolvedValueOnce([repositories[0]])
    fetchGitHubRepositoriesMock.mockRejectedValueOnce(new GitHubApiError('not-found'))
    const user = userEvent.setup()

    render(<App />)

    const input = screen.getByLabelText(/github username/i)
    const button = screen.getByRole('button', { name: /explore repositories/i })

    await user.type(input, 'octocat')
    await user.click(button)
    await screen.findByRole('article', { name: 'alpha-tools' })

    await user.clear(input)
    await user.type(input, 'missing-user')
    await user.click(button)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /we could not find that github profile/i,
    )
    expect(screen.getByText(/profile: missing-user/)).toBeInTheDocument()
    expect(screen.getByText(/repos: 0 loaded/)).toBeInTheDocument()
    expect(screen.getByText(/status: not-found/)).toBeInTheDocument()
  })

  it('resets terminal profile and shows empty username supporting text', async () => {
    fetchGitHubRepositoriesMock.mockResolvedValueOnce([repositories[0]])
    fetchGitHubRepositoriesMock.mockRejectedValueOnce(
      new GitHubApiError('empty-username'),
    )
    const user = userEvent.setup()

    render(<App />)

    const input = screen.getByLabelText(/github username/i)
    const button = screen.getByRole('button', { name: /explore repositories/i })

    await user.type(input, 'octocat')
    await user.click(button)
    await screen.findByRole('article', { name: 'alpha-tools' })

    await user.clear(input)
    await user.click(button)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /enter a github username before searching/i,
    )
    expect(
      screen.getByText(/type a username and submit the form to continue/i),
    ).toBeInTheDocument()
    expect(screen.getByText(/profile: waiting/)).toBeInTheDocument()
    expect(screen.getByText(/repos: 0 loaded/)).toBeInTheDocument()
    expect(screen.getByText(/status: empty-username/)).toBeInTheDocument()
  })

  it('renders the rate-limit error', async () => {
    fetchGitHubRepositoriesMock.mockRejectedValue(new GitHubApiError('rate-limit'))
    const user = userEvent.setup()

    render(<App />)

    await user.type(screen.getByLabelText(/github username/i), 'octocat')
    await user.click(screen.getByRole('button', { name: /explore repositories/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /github api rate limit reached/i,
    )
  })

  it('renders the network error', async () => {
    fetchGitHubRepositoriesMock.mockRejectedValue(new GitHubApiError('network-error'))
    const user = userEvent.setup()

    render(<App />)

    await user.type(screen.getByLabelText(/github username/i), 'octocat')
    await user.click(screen.getByRole('button', { name: /explore repositories/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /a network error occurred/i,
    )
  })

  it('disables form controls while loading', async () => {
    const request = deferred<GitHubRepository[]>()
    fetchGitHubRepositoriesMock.mockReturnValue(request.promise)
    const user = userEvent.setup()

    render(<App />)

    const input = screen.getByLabelText(/github username/i)
    const button = screen.getByRole('button', { name: /explore repositories/i })

    await user.type(input, 'octocat')
    await user.click(button)

    expect(input).toBeDisabled()
    expect(button).toBeDisabled()

    request.resolve([])
  })

  it('renders repository external link attributes', async () => {
    fetchGitHubRepositoriesMock.mockResolvedValue([repositories[0]])

    await searchForOctocat()

    const link = await screen.findByRole('link', { name: 'View repository' })

    expect(link).toHaveAttribute('href', repositories[0].html_url)
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noreferrer')
  })
})
