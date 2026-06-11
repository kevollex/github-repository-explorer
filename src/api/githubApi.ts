import type { GitHubRepository } from '../types/github'

export type GitHubApiErrorCode =
  | 'empty-username'
  | 'not-found'
  | 'rate-limit'
  | 'request-failed'
  | 'network-error'

export class GitHubApiError extends Error {
  readonly code: GitHubApiErrorCode

  constructor(code: GitHubApiErrorCode) {
    super(code)
    this.name = 'GitHubApiError'
    this.code = code
  }
}

export async function fetchGitHubRepositories(
  username: string,
): Promise<GitHubRepository[]> {
  const trimmedUsername = username.trim()

  if (!trimmedUsername) {
    throw new GitHubApiError('empty-username')
  }

  const encodedUsername = encodeURIComponent(trimmedUsername)
  const url = `https://api.github.com/users/${encodedUsername}/repos?type=owner&sort=updated&direction=desc&per_page=100`

  let response: Response

  try {
    response = await fetch(url, {
      headers: {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2026-03-10',
      },
    })
  } catch {
    throw new GitHubApiError('network-error')
  }

  if (!response.ok) {
    if (response.status === 404) {
      throw new GitHubApiError('not-found')
    }

    if (response.status === 403 || response.status === 429) {
      throw new GitHubApiError('rate-limit')
    }

    throw new GitHubApiError('request-failed')
  }

  return response.json()
}
