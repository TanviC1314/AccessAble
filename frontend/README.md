# Frontend

React + TypeScript app, built with Vite, using MapLibre for the interactive
accessibility report map.

## Status

The app shell exists: routing (Map / Report a barrier / Organisation dashboard)
and layout/navigation. Both of Phase 2's features are functional end to end:

- **Report submission** — pick a category, write a description, click the
  map to set a location, optionally attach a photo, submit. Posts to the
  backend's `/reports` API.
- **Map** — the home page fetches `GET /reports` and plots every report as a
  marker; clicking one shows a popup with its category, description, and
  status.

There's no clustering or filtering on the map yet, and the organisation
dashboard is still a placeholder (no authentication wiring, no triage). See
[`../docs/architecture.md`](../docs/architecture.md) and
[`../docs/roadmap.md`](../docs/roadmap.md) for the planned screens and build
order.

## Running locally (without Docker)

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173`. It expects the backend at
`http://localhost:8000` by default (see `VITE_API_BASE_URL` in `../.env.example`).

## Building

```bash
npm run build
```

## Linting

```bash
npm run lint
```

## Running via Docker Compose

From the repository root:

```bash
docker compose up frontend backend db
```
