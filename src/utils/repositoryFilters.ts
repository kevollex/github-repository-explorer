import type { GitHubRepository } from '../types/github'

export type RepositorySortOption = 'updated' | 'stars' | 'name'

export function getAvailableLanguages(
  repositories: GitHubRepository[],
): string[] {
  return Array.from(
    new Set(
      repositories
        .map((repository) => repository.language)
        .filter((language): language is string => language !== null),
    ),
  ).sort((firstLanguage, secondLanguage) =>
    firstLanguage.localeCompare(secondLanguage),
  )
}

export function filterAndSortRepositories(
  repositories: GitHubRepository[],
  searchTerm: string,
  language: string,
  sortOption: RepositorySortOption,
): GitHubRepository[] {
  const normalizedSearchTerm = searchTerm.trim().toLowerCase()

  return repositories
    .filter((repository) => {
      const matchesSearch =
        normalizedSearchTerm === '' ||
        repository.name.toLowerCase().includes(normalizedSearchTerm) ||
        (repository.description ?? '').toLowerCase().includes(normalizedSearchTerm)
      const matchesLanguage = language === '' || repository.language === language

      return matchesSearch && matchesLanguage
    })
    .toSorted((firstRepository, secondRepository) => {
      if (sortOption === 'stars') {
        return secondRepository.stargazers_count - firstRepository.stargazers_count
      }

      if (sortOption === 'name') {
        return firstRepository.name.localeCompare(secondRepository.name)
      }

      return (
        Date.parse(secondRepository.updated_at) -
        Date.parse(firstRepository.updated_at)
      )
    })
}
