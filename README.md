# GitHub Repository Explorer

## Overview

GitHub Repository Explorer is a responsive React and TypeScript frontend
application for exploring a GitHub user's public repositories through the GitHub
REST API.

Live demo: https://kevollex.github.io/github-repository-explorer/

## Features

- GitHub username search.
- Public repository retrieval.
- Repository cards with language, stars, forks, and updated date.
- Repository search by name and description.
- Language filtering.
- Sorting by update date, stars, or name.
- Loading, empty, success, and error states.
- Typed error handling for API and network failures.
- Responsive dark layout built with native CSS.
- Automated tests with Vitest and React Testing Library.
- GitHub Actions CI.
- Docker support with Nginx.

## Screenshots

### Initial state

![GitHub Repository Explorer initial state](docs/screenshots/initial-state.png)

### Repository results

![GitHub Repository Explorer repository results](docs/screenshots/repository-results.png)

## Technology Stack

- React
- TypeScript
- Vite
- Native CSS
- GitHub REST API
- Vitest
- React Testing Library
- Docker
- Nginx
- GitHub Actions

## API Considerations

- Only public repositories owned by the searched profile are requested.
- The frontend does not store a GitHub authentication token.
- GitHub unauthenticated API limits apply.
- The current request returns a maximum of 100 repositories.

## Local Development

```bash
npm install
npm run dev
```

## Available Scripts

```bash
npm run dev
npm run test
npm run test:watch
npm run lint
npm run build
```

## Docker

Start the application with Docker Compose:

```bash
docker compose up --build
```

The application will be available at:

```text
http://localhost:8080
```

Stop the container:

```bash
docker compose down
```

## Testing

The test suite covers API behavior, typed error mapping, asynchronous hook state,
repository filtering and sorting, reusable components, and observable user
interactions.

## Project Structure

```text
src/
├── api/          # GitHub REST API boundary and API tests
├── components/   # Repository card and filter components
├── hooks/        # Asynchronous repository search hook
├── test/         # Vitest setup
├── types/        # Shared TypeScript contracts
└── utils/        # Repository filtering and sorting utilities
```

## Limitations

- Public repositories only.
- Maximum of 100 repositories per search.
- No authentication.
- No pagination.
