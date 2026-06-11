# GitHub Repository Explorer

GitHub Repository Explorer is a React and TypeScript frontend portfolio project
for searching a GitHub user and exploring their public repositories through the
public GitHub REST API.

The application displays repository cards with asynchronous loading, empty,
success, and error states. Loaded repositories can be explored locally with
client-side search, language filtering, and sorting by update date, stars, or
name.

## Technology Stack

- React
- TypeScript
- Vite
- Native CSS
- Vitest
- React Testing Library
- jsdom
- ESLint

## Available Commands

- `npm run dev`: start the local development server.
- `npm run test`: run the test suite once.
- `npm run test:watch`: run the test suite in watch mode.
- `npm run lint`: run ESLint.
- `npm run build`: create a production build.
- `npm run preview`: preview the production build locally.

## Current Limitations

- Only public repositories owned by the searched profile are requested.
- GitHub returns a maximum of 100 repositories for each search.
- Local filters work only on the repositories returned by the current search.
- No authentication token is stored in the frontend.
- Unauthenticated GitHub API rate limits apply.
