import { type FormEvent, useState } from 'react'

import { useGitHubRepositories } from './hooks/useGitHubRepositories'
import './App.css'

function App() {
  const [username, setUsername] = useState('')
  const {
    repositories,
    isLoading,
    error,
    searchedUsername,
    searchRepositories,
  } = useGitHubRepositories()

  const errorSupportingText =
    error?.code === 'empty-username'
      ? 'Type a username and submit the form to continue.'
      : 'Review the username or try again when GitHub is available.'

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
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
              <ul className="repository-list" aria-label="Repositories">
                {repositories.map((repository) => (
                  <li key={repository.id}>
                    <div>
                      <h3>{repository.name}</h3>
                      <p>
                        {repository.description ||
                          'No repository description available.'}
                      </p>
                      <span>
                        Language: {repository.language || 'Not specified'}
                      </span>
                    </div>
                    <a
                      href={repository.html_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open repository
                    </a>
                  </li>
                ))}
              </ul>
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
