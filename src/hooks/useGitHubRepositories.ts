import { useState } from 'react'

import {
  GitHubApiError,
  type GitHubApiErrorCode,
  fetchGitHubRepositories,
} from '../api/githubApi'
import type { GitHubRepository } from '../types/github'

interface RepositorySearchError {
  code: GitHubApiErrorCode
  message: string
}

const errorMessages: Record<GitHubApiErrorCode, string> = {
  'empty-username': 'Enter a GitHub username before searching.',
  'not-found': 'We could not find that GitHub profile.',
  'rate-limit': 'GitHub API rate limit reached. Please try again later.',
  'request-failed': 'GitHub could not complete the request. Please try again.',
  'network-error': 'A network error occurred. Check your connection and try again.',
}

function toRepositorySearchError(error: unknown): RepositorySearchError {
  if (error instanceof GitHubApiError) {
    return {
      code: error.code,
      message: errorMessages[error.code],
    }
  }

  return {
    code: 'request-failed',
    message: errorMessages['request-failed'],
  }
}

export function useGitHubRepositories() {
  const [repositories, setRepositories] = useState<GitHubRepository[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<RepositorySearchError | null>(null)
  const [searchedUsername, setSearchedUsername] = useState('')

  async function searchRepositories(username: string) {
    const trimmedUsername = username.trim()

    setError(null)
    setIsLoading(true)

    try {
      const nextRepositories = await fetchGitHubRepositories(trimmedUsername)
      setRepositories(nextRepositories)
      setSearchedUsername(trimmedUsername)
    } catch (nextError) {
      const repositorySearchError = toRepositorySearchError(nextError)

      setRepositories([])
      setSearchedUsername(
        repositorySearchError.code === 'empty-username' ? '' : trimmedUsername,
      )
      setError(repositorySearchError)
    } finally {
      setIsLoading(false)
    }
  }

  return {
    repositories,
    isLoading,
    error,
    searchedUsername,
    searchRepositories,
  }
}
