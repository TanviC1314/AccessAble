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

There's no clustering or filtering on the public map yet. Organisation login
now works:

- **`/login`** — org-staff/admin sign-in. Stores the JWT in `localStorage` and
  verifies it against `GET /auth/me` on load; an invalid/expired token is
  dropped automatically.
- **`/dashboard`** — gated by a `RequireStaff` route guard: a reporter or a
  signed-out visitor is redirected to `/login` and sent back to `/dashboard`
  afterwards. The dashboard screen itself is still a placeholder — triage UI
  is the next piece.

See [`../docs/architecture.md`](../docs/architecture.md) and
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
