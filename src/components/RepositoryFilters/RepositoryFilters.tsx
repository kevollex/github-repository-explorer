import type { RepositorySortOption } from '../../utils/repositoryFilters'

interface RepositoryFiltersProps {
  searchTerm: string
  selectedLanguage: string
  sortOption: RepositorySortOption
  languages: string[]
  onSearchTermChange: (searchTerm: string) => void
  onLanguageChange: (language: string) => void
  onSortOptionChange: (sortOption: RepositorySortOption) => void
  onClearFilters: () => void
}

export function RepositoryFilters({
  searchTerm,
  selectedLanguage,
  sortOption,
  languages,
  onSearchTermChange,
  onLanguageChange,
  onSortOptionChange,
  onClearFilters,
}: RepositoryFiltersProps) {
  const filtersAreDefault =
    searchTerm === '' && selectedLanguage === '' && sortOption === 'updated'

  return (
    <div className="repository-filters" aria-label="Repository filters">
      <div className="filter-field filter-field-search">
        <label htmlFor="repository-search">Search repositories</label>
        <input
          id="repository-search"
          type="search"
          value={searchTerm}
          onChange={(event) => onSearchTermChange(event.target.value)}
        />
      </div>

      <div className="filter-field">
        <label htmlFor="repository-language">Language</label>
        <select
          id="repository-language"
          value={selectedLanguage}
          onChange={(event) => onLanguageChange(event.target.value)}
        >
          <option value="">All languages</option>
          {languages.map((language) => (
            <option key={language} value={language}>
              {language}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="repository-sort">Sort by</label>
        <select
          id="repository-sort"
          value={sortOption}
          onChange={(event) =>
            onSortOptionChange(event.target.value as RepositorySortOption)
          }
        >
          <option value="updated">Recently updated</option>
          <option value="stars">Most stars</option>
          <option value="name">Name A–Z</option>
        </select>
      </div>

      <button type="button" onClick={onClearFilters} disabled={filtersAreDefault}>
        Clear filters
      </button>
    </div>
  )
}
