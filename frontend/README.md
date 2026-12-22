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
and the dashboard now work:

- **`/login`** — org-staff/admin sign-in. Stores the JWT in `localStorage` and
  verifies it against `GET /auth/me` on load; an invalid/expired token is
  dropped automatically.
- **`/dashboard`** — gated by a `RequireStaff` route guard: a reporter or a
  signed-out visitor is redirected to `/login` and sent back to `/dashboard`
  afterwards. Shows every report (filterable by status, category, a
  created-date range, and a debounced description text search) as a list and
  on a map side by side, 50 at a time with a "Load more" button underneath
  the list (changing any filter resets back to the first page); selecting
  one shows its photos and status history,
  and lets staff change its status and/or assign it, picked by email from a
  dropdown backed by `GET /organisations/staff` (falls back to a plain user-ID
  input if that list fails to load), or via the "Assign to me" shortcut. A
  row of summary cards (`GET /reports/stats`)
  shows the total, a per-status breakdown, and the average time to
  resolution ("n/a" if nothing's been resolved yet; shown in hours under a
  day, days otherwise), and refreshes immediately after a status change.
  An "Export CSV" button (entirely client-side - it reuses
  the already-fetched, already-filtered report list, no extra API call)
  downloads the currently visible reports as a CSV file.
- **`/my-reports`** — gated by a `RequireAuth` route guard (any signed-in
  user, not staff-only): lists just the reports the signed-in user
  personally submitted, via `GET /reports?mine=true`. Linked from the nav
  bar whenever someone is signed in.
- **`/account`** — also `RequireAuth`-gated. A "Change password" form
  (current password, new password, confirmation) backed by the new
  `POST /auth/change-password` endpoint; works for any signed-in role, not
  just staff. The signed-in user's email in the nav bar now links here
  instead of being plain text.

There is **no organisation-scoped view**: every org_staff/admin sees every
report, not just their own organisation's. The data model has no concept of
an organisation's service area yet (see the open question in
[`../docs/architecture.md`](../docs/architecture.md)), so "scoped to an
organisation's reports/area" from the roadmap is deliberately simplified to
"all reports" for now.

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
