import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { GitHubApiError, fetchGitHubRepositories } from '../api/githubApi'
import type { GitHubRepository } from '../types/github'
import { useGitHubRepositories } from './useGitHubRepositories'

vi.mock('../api/githubApi', async () => {
  const actual =
    await vi.importActual<typeof import('../api/githubApi')>('../api/githubApi')

  return {
    ...actual,
    fetchGitHubRepositories: vi.fn(),
  }
})

const fetchGitHubRepositoriesMock = vi.mocked(fetchGitHubRepositories)

const repository: GitHubRepository = {
  id: 1,
  name: 'portfolio',
  html_url: 'https://github.com/octocat/portfolio',
  description: 'Portfolio project',
  language: 'TypeScript',
  stargazers_count: 12,
  forks_count: 2,
  updated_at: '2026-06-01T00:00:00Z',
}

function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((nextResolve) => {
    resolve = nextResolve
  })

  return { promise, resolve }
}

describe('useGitHubRepositories', () => {
  beforeEach(() => {
    fetchGitHubRepositoriesMock.mockReset()
  })

  it('starts with the initial state', () => {
    const { result } = renderHook(() => useGitHubRepositories())

    expect(result.current.repositories).toEqual([])
    expect(result.current.isLoading).toBe(false)
    expect(result.current.error).toBeNull()
    expect(result.current.searchedUsername).toBe('')
  })

  it('sets loading while the request is pending', async () => {
    const request = deferred<GitHubRepository[]>()
    fetchGitHubRepositoriesMock.mockReturnValue(request.promise)
    const { result } = renderHook(() => useGitHubRepositories())

    await act(async () => {
      void result.current.searchRepositories('octocat')
    })

    expect(result.current.isLoading).toBe(true)

    await act(async () => {
      request.resolve([repository])
      await request.promise
    })
  })

  it('stores repositories and the trimmed username on success', async () => {
    fetchGitHubRepositoriesMock.mockResolvedValue([repository])
    const { result } = renderHook(() => useGitHubRepositories())

    await act(async () => {
      await result.current.searchRepositories(' octocat ')
    })

    expect(result.current.repositories).toEqual([repository])
    expect(result.current.searchedUsername).toBe('octocat')
    expect(result.current.error).toBeNull()
    expect(result.current.isLoading).toBe(false)
  })

  it('handles an empty successful response', async () => {
    fetchGitHubRepositoriesMock.mockResolvedValue([])
    const { result } = renderHook(() => useGitHubRepositories())

    await act(async () => {
      await result.current.searchRepositories('octocat')
    })

    expect(result.current.repositories).toEqual([])
    expect(result.current.searchedUsername).toBe('octocat')
    expect(result.current.error).toBeNull()
  })

  it('exposes a user-friendly error on failure', async () => {
    fetchGitHubRepositoriesMock.mockRejectedValue(new GitHubApiError('not-found'))
    const { result } = renderHook(() => useGitHubRepositories())

    await act(async () => {
      await result.current.searchRepositories('missing-user')
    })

    expect(result.current.repositories).toEqual([])
    expect(result.current.error).toEqual({
      code: 'not-found',
      message: 'We could not find that GitHub profile.',
    })
    expect(result.current.isLoading).toBe(false)
  })

  it('clears stale repositories when a later request fails', async () => {
    fetchGitHubRepositoriesMock
      .mockResolvedValueOnce([repository])
      .mockRejectedValueOnce(new GitHubApiError('rate-limit'))
    const { result } = renderHook(() => useGitHubRepositories())

    await act(async () => {
      await result.current.searchRepositories('octocat')
    })
    expect(result.current.repositories).toEqual([repository])

    await act(async () => {
      await result.current.searchRepositories('octocat')
    })

    await waitFor(() => {
      expect(result.current.repositories).toEqual([])
    })
    expect(result.current.error?.code).toBe('rate-limit')
  })
})
