# Contributing to AccessAble

Thank you for your interest in contributing. This project is currently in its
**foundation stage** — the repository structure, configuration, and documentation
exist, but application code has not been written yet. This document describes the
development guidelines the project intends to follow as code is added.

## Project Structure

```
AccessAble/
├── frontend/   # React + TypeScript + Vite
├── backend/    # Python + FastAPI
├── docs/       # Architecture and roadmap documentation
└── infra/      # Infrastructure configuration beyond local dev
```

## Getting Set Up

1. Install [Docker](https://www.docker.com/) and Docker Compose.
2. Copy `.env.example` to `.env` and adjust values for your local setup.
3. Once application code exists, `docker compose up` will bring up the database,
   backend, and frontend together.

Until the frontend and backend are scaffolded, there is no application to run.

## Branching and Commits

- Create a feature branch from `main` for each change: `feature/<short-description>`
  or `fix/<short-description>`.
- Keep commits focused and write descriptive commit messages (what changed and why).
- Open a pull request against `main` and describe the change, including any
  decisions or trade-offs that reviewers should know about.

## Code Style (intended, once code is added)

- **Frontend:** TypeScript with strict mode enabled; components kept small and
  typed; linting/formatting via ESLint and Prettier.
- **Backend:** Python, type-hinted, formatted with a standard formatter (e.g.
  `black`); FastAPI routers organised by resource/domain.
- **Database:** schema changes go through migrations, never manual edits to a
  running database.

## AI Feature Contributions

Features such as issue classification, duplicate detection, and severity
recommendation are **planned, not implemented**. If you want to contribute in this
area, please open an issue first to discuss the approach — see
[`docs/roadmap.md`](docs/roadmap.md) for the current thinking.

## Reporting Issues

Please open a GitHub issue with:

- A clear description of the problem or suggestion.
- Steps to reproduce (for bugs), once there is a running application to reproduce
  issues against.
- Any relevant context (browser, OS, etc.) where applicable.

## Code of Conduct

Be respectful and constructive. This project exists to make accessibility
information more available and actionable — contributions and discussion should
reflect that goal.
