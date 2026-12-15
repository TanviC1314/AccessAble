# Frontend

React + TypeScript app, built with Vite, using MapLibre for the interactive
accessibility report map.

## Status

The app shell exists: routing (Map / Report a barrier / Organisation dashboard),
layout/navigation, and a working MapLibre map on the home page. The report
submission form and the organisation dashboard are placeholder pages — no photo
upload, location picker, authentication, or backend-backed data yet. See
[`../docs/architecture.md`](../docs/architecture.md) and
[`../docs/roadmap.md`](../docs/roadmap.md) for the planned screens and build order.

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
