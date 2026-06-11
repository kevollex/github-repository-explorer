import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  GitHubApiError,
  fetchGitHubRepositories,
} from './githubApi'
import type { GitHubRepository } from '../types/github'

const repository: GitHubRepository = {
  id: 1,
  name: 'hello-world',
  html_url: 'https://github.com/octocat/hello-world',
  description: 'A sample repository',
  language: 'TypeScript',
  stargazers_count: 42,
  forks_count: 7,
  updated_at: '2026-06-01T00:00:00Z',
}

function mockFetchResponse(status: number, data: unknown = []) {
  return vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: vi.fn().mockResolvedValue(data),
  })
}

describe('fetchGitHubRepositories', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('builds the encoded request and returns parsed repository data', async () => {
    const fetchMock = mockFetchResponse(200, [repository])
    vi.stubGlobal('fetch', fetchMock)

    await expect(fetchGitHubRepositories(' octo cat ')).resolves.toEqual([
      repository,
    ])

    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.github.com/users/octo%20cat/repos?type=owner&sort=updated&direction=desc&per_page=100',
      {
        headers: {
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2026-03-10',
        },
      },
    )
  })

  it('rejects an empty username before calling fetch', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    await expect(fetchGitHubRepositories('   ')).rejects.toMatchObject({
      code: 'empty-username',
    })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('returns a typed not-found error for 404 responses', async () => {
    vi.stubGlobal('fetch', mockFetchResponse(404))

    await expect(fetchGitHubRepositories('missing-user')).rejects.toMatchObject({
      code: 'not-found',
    })
  })

  it('returns a typed rate-limit error for 403 responses', async () => {
    vi.stubGlobal('fetch', mockFetchResponse(403))

    await expect(fetchGitHubRepositories('octocat')).rejects.toMatchObject({
      code: 'rate-limit',
    })
  })

  it('returns a typed rate-limit error for 429 responses', async () => {
    vi.stubGlobal('fetch', mockFetchResponse(429))

    await expect(fetchGitHubRepositories('octocat')).rejects.toMatchObject({
      code: 'rate-limit',
    })
  })

  it('returns a typed request-failed error for other unsuccessful responses', async () => {
    vi.stubGlobal('fetch', mockFetchResponse(500))

    await expect(fetchGitHubRepositories('octocat')).rejects.toMatchObject({
      code: 'request-failed',
    })
  })

  it('returns a typed network-error when fetch throws', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Offline')))

    await expect(fetchGitHubRepositories('octocat')).rejects.toBeInstanceOf(
      GitHubApiError,
    )
    await expect(fetchGitHubRepositories('octocat')).rejects.toMatchObject({
      code: 'network-error',
    })
  })
})
