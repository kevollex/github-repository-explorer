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

const repository: GitHubRepository = {
  id: 1,
  name: 'repo-explorer',
  html_url: 'https://github.com/octocat/repo-explorer',
  description: 'Explore public repositories',
  language: 'TypeScript',
  stargazers_count: 8,
  forks_count: 1,
  updated_at: '2026-06-01T00:00:00Z',
}

function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((nextResolve) => {
    resolve = nextResolve
  })

  return { promise, resolve }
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

  it('renders successful repository search results', async () => {
    fetchGitHubRepositoriesMock.mockResolvedValue([repository])
    const user = userEvent.setup()

    render(<App />)

    await user.type(screen.getByLabelText(/github username/i), ' octocat ')
    await user.click(screen.getByRole('button', { name: /explore repositories/i }))

    expect(
      await screen.findByRole('heading', {
        name: /octocat has 1 public repositories/i,
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('repo-explorer')).toBeInTheDocument()
    expect(screen.getByText('Explore public repositories')).toBeInTheDocument()
    expect(screen.getByText(/language: typescript/i)).toBeInTheDocument()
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
    const user = userEvent.setup()

    render(<App />)

    await user.type(screen.getByLabelText(/github username/i), 'octocat')
    await user.click(screen.getByRole('button', { name: /explore repositories/i }))

    expect(
      await screen.findByText(
        /this profile does not have public repositories to display/i,
      ),
    ).toBeInTheDocument()
  })

  it('renders the not-found error and updates terminal metadata', async () => {
    fetchGitHubRepositoriesMock.mockResolvedValueOnce([repository])
    fetchGitHubRepositoriesMock.mockRejectedValueOnce(new GitHubApiError('not-found'))
    const user = userEvent.setup()

    render(<App />)

    const input = screen.getByLabelText(/github username/i)
    const button = screen.getByRole('button', { name: /explore repositories/i })

    await user.type(input, 'octocat')
    await user.click(button)
    await screen.findByText('repo-explorer')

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
    fetchGitHubRepositoriesMock.mockResolvedValueOnce([repository])
    fetchGitHubRepositoriesMock.mockRejectedValueOnce(
      new GitHubApiError('empty-username'),
    )
    const user = userEvent.setup()

    render(<App />)

    const input = screen.getByLabelText(/github username/i)
    const button = screen.getByRole('button', { name: /explore repositories/i })

    await user.type(input, 'octocat')
    await user.click(button)
    await screen.findByText('repo-explorer')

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
    fetchGitHubRepositoriesMock.mockResolvedValue([repository])
    const user = userEvent.setup()

    render(<App />)

    await user.type(screen.getByLabelText(/github username/i), 'octocat')
    await user.click(screen.getByRole('button', { name: /explore repositories/i }))

    const link = await screen.findByRole('link', { name: /open repository/i })

    expect(link).toHaveAttribute('href', repository.html_url)
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noreferrer')
  })
})
