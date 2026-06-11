import './App.css'

function App() {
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

            <form className="search-form" aria-label="GitHub profile search">
              <label htmlFor="github-username">GitHub username</label>
              <div className="search-controls">
                <input
                  id="github-username"
                  name="username"
                  type="text"
                  placeholder="octocat"
                  autoComplete="off"
                  spellCheck="false"
                />
                <button type="submit">Explore repositories</button>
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
              <code>{`profile: waiting
repos: pending search
sort: recently updated
status: ready`}</code>
            </pre>
          </aside>
        </section>

        <section className="empty-state" aria-labelledby="empty-state-title">
          <div>
            <p className="section-label">Initial state</p>
            <h2 id="empty-state-title">Search for a GitHub profile to begin.</h2>
            <p>
              Repository results will appear here in the next stage after the
              GitHub API integration is added.
            </p>
          </div>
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
