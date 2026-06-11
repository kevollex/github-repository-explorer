import { type FormEvent, useState } from 'react'

import { RepositoryCard } from './components/RepositoryCard/RepositoryCard'
import { RepositoryFilters } from './components/RepositoryFilters/RepositoryFilters'
import { useGitHubRepositories } from './hooks/useGitHubRepositories'
import {
  filterAndSortRepositories,
  getAvailableLanguages,
  type RepositorySortOption,
} from './utils/repositoryFilters'
import './App.css'

function App() {
  const [username, setUsername] = useState('')
  const [repositorySearchTerm, setRepositorySearchTerm] = useState('')
  const [selectedLanguage, setSelectedLanguage] = useState('')
  const [sortOption, setSortOption] =
    useState<RepositorySortOption>('updated')
  const {
    repositories,
    isLoading,
    error,
    searchedUsername,
    searchRepositories,
  } = useGitHubRepositories()

  const availableLanguages = getAvailableLanguages(repositories)
  const filteredRepositories = filterAndSortRepositories(
    repositories,
    repositorySearchTerm,
    selectedLanguage,
    sortOption,
  )
  const resultsSummary =
    filteredRepositories.length === repositories.length
      ? `Showing ${repositories.length} repositories`
      : `Showing ${filteredRepositories.length} of ${repositories.length} repositories`
  const errorSupportingText =
    error?.code === 'empty-username'
      ? 'Type a username and submit the form to continue.'
      : 'Review the username or try again when GitHub is available.'

  function clearRepositoryFilters() {
    setRepositorySearchTerm('')
    setSelectedLanguage('')
    setSortOption('updated')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    clearRepositoryFilters()
    void searchRepositories(username.trim())
  }

  return (
    <div className="app-shell">
      <header className="site-header" aria-label="Application header">
        <a className="brand" href="/" aria-label="GitHub Repository Explorer home">
          <span className="brand-mark" aria-hidden="true">
            GH
          </span>
          <span>Repository Explorer</span>
        </a>
        <span className="header-status">Frontend portfolio project</span>
      </header>

      <main>
        <section className="hero" aria-labelledby="page-title">
          <div className="hero-content">
            <p className="eyebrow">Developer search workspace</p>
            <h1 id="page-title">GitHub Repository Explorer</h1>
            <p className="subtitle">
              Search a GitHub profile and prepare a focused view of its public
              repositories, languages, and project activity.
            </p>

            <form
              className="search-form"
              aria-label="GitHub profile search"
              onSubmit={handleSubmit}
            >
              <label htmlFor="github-username">GitHub username</label>
              <div className="search-controls">
                <input
                  id="github-username"
                  name="username"
                  type="text"
                  placeholder="octocat"
                  autoComplete="off"
                  spellCheck="false"
                  value={username}
                  disabled={isLoading}
                  onChange={(event) => setUsername(event.target.value)}
                />
                <button type="submit" disabled={isLoading}>
                  Explore repositories
                </button>
              </div>
            </form>
          </div>

          <aside className="terminal-panel" aria-label="Repository preview">
            <div className="terminal-bar" aria-hidden="true">
              <span></span>
              <span></span>
              <span></span>
            </div>
            <pre>
              <code>{`profile: ${searchedUsername || 'waiting'}
repos: ${isLoading ? 'loading' : `${repositories.length} loaded`}
sort: recently updated
status: ${error ? error.code : 'ready'}`}</code>
            </pre>
          </aside>
        </section>

        <section className="empty-state" aria-labelledby="empty-state-title">
          {isLoading ? (
            <div role="status" aria-live="polite">
              <p className="section-label">Searching</p>
              <h2 id="empty-state-title">Loading repositories...</h2>
              <p>Requesting public repository data from GitHub.</p>
            </div>
          ) : error ? (
            <div role="alert">
              <p className="section-label">Search error</p>
              <h2 id="empty-state-title">{error.message}</h2>
              <p>{errorSupportingText}</p>
            </div>
          ) : searchedUsername && repositories.length > 0 ? (
            <div className="results-panel">
              <p className="section-label">Search results</p>
              <h2 id="empty-state-title">
                {searchedUsername} has {repositories.length} public repositories.
              </h2>

              <RepositoryFilters
                searchTerm={repositorySearchTerm}
                selectedLanguage={selectedLanguage}
                sortOption={sortOption}
                languages={availableLanguages}
                onSearchTermChange={setRepositorySearchTerm}
                onLanguageChange={setSelectedLanguage}
                onSortOptionChange={setSortOption}
                onClearFilters={clearRepositoryFilters}
              />

              <p className="results-summary">{resultsSummary}</p>

              {filteredRepositories.length > 0 ? (
                <ul className="repository-grid" aria-label="Repositories">
                  {filteredRepositories.map((repository) => (
                    <li key={repository.id}>
                      <RepositoryCard repository={repository} />
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="no-filter-matches">
                  <h3>No repositories match your filters.</h3>
                  <p>
                    Adjust your search or clear the filters to see more
                    repositories.
                  </p>
                  <button type="button" onClick={clearRepositoryFilters}>
                    Clear filters
                  </button>
                </div>
              )}
            </div>
          ) : searchedUsername ? (
            <div>
              <p className="section-label">Search results</p>
              <h2 id="empty-state-title">
                This profile does not have public repositories to display.
              </h2>
              <p>Try another GitHub username to explore public repositories.</p>
            </div>
          ) : (
            <div>
              <p className="section-label">Initial state</p>
              <h2 id="empty-state-title">Search for a GitHub profile to begin.</h2>
              <p>
                Enter a username to load the latest public repositories owned by
                that profile.
              </p>
            </div>
          )}
          <div className="signal-grid" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
            <span></span>
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
