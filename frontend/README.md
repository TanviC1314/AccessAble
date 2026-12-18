# Frontend

React + TypeScript app, built with Vite, using MapLibre for the interactive
accessibility report map.

## Status

The app shell exists: routing (Map / Report a barrier / Organisation dashboard),
layout/navigation, and a working MapLibre map on the home page. The report
submission form is functional end to end: pick a category, write a
description, click the map to set a location, optionally attach a photo, and
submit — it posts to the backend's `/reports` API. The map on the home page
does not render real reports yet (static demo base map only), and the
organisation dashboard is still a placeholder — no authentication wiring, no
triage. See [`../docs/architecture.md`](../docs/architecture.md) and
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
