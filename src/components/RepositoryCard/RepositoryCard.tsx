import type { GitHubRepository } from '../../types/github'

interface RepositoryCardProps {
  repository: GitHubRepository
}

const updatedDateFormatter = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
  year: 'numeric',
})

function formatUpdatedDate(updatedAt: string) {
  return `Updated ${updatedDateFormatter.format(new Date(updatedAt))}`
}

export function RepositoryCard({ repository }: RepositoryCardProps) {
  const description =
    repository.description || 'No repository description available.'
  const language = repository.language || 'Not specified'

  return (
    <article className="repository-card" aria-labelledby={`repository-${repository.id}`}>
      <div className="repository-card-content">
        <div>
          <h3 id={`repository-${repository.id}`}>{repository.name}</h3>
          <p>{description}</p>
        </div>

        <dl className="repository-card-meta">
          <div className="repository-card-language">
            <dt>Language</dt>
            <dd>{language}</dd>
          </div>
          <div>
            <dt>Stars</dt>
            <dd aria-label={`${repository.stargazers_count} stars`}>
              {repository.stargazers_count}
            </dd>
          </div>
          <div>
            <dt>Forks</dt>
            <dd aria-label={`${repository.forks_count} forks`}>
              {repository.forks_count}
            </dd>
          </div>
        </dl>
      </div>

      <div className="repository-card-footer">
        <span>{formatUpdatedDate(repository.updated_at)}</span>
        <a href={repository.html_url} target="_blank" rel="noreferrer">
          View repository
        </a>
      </div>
    </article>
  )
}
