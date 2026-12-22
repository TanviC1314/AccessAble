# Backend

Python + FastAPI service, backed by PostgreSQL + PostGIS for geospatial queries.

## Status

The application skeleton, the data model with an Alembic migration, basic
authentication, a reports API (create/list/get, plus photo upload), report
triage (status/assignment, org-staff/admin-only), and organisation/staff
provisioning all exist. See [`../docs/architecture.md`](../docs/architecture.md)
and [`../docs/roadmap.md`](../docs/roadmap.md) for the planned design and build
order.

## Authentication

- `POST /auth/signup` — `{"email": ..., "password": ...}` → creates a plain
  **reporter** account. There is deliberately no way to self-assign the
  `org_staff` or `admin` role from this endpoint.
- `POST /auth/login` — OAuth2 password form (`username`=email, `password`) →
  `{"access_token": ..., "token_type": "bearer"}`.
- `GET /auth/me` — requires `Authorization: Bearer <token>` → the current user.
- `POST /auth/change-password` — `{"current_password": ..., "new_password": ...}`
  → 204 on success. Requires a valid token; 400 if `current_password` is
  wrong. Any role can change their own password this way.

## Organisations (admin-only)

There is no public signup for `org_staff` or `admin` — the very first admin
account is created by a local script, never over HTTP:

```bash
docker compose exec backend python -m app.scripts.create_admin --email admin@example.com
# (omit --password to be prompted, so it never ends up in shell history)
```

From there, an admin can provision organisations and staff over the API:

- `POST /organisations` — `{"name": ...}` → creates an organisation.
  Admin-only (403 for anyone else).
- `GET /organisations` — lists all organisations. Admin-only.
- `POST /organisations/{id}/staff` — `{"email": ..., "password": ...}` →
  creates an `org_staff` account tied to that organisation. Admin-only.
- `GET /organisations/staff` — lists every `org_staff`/`admin` account
  (id, email, role, organisation_id), sorted by email. Open to any
  org_staff or admin (not admin-only) — it backs the assignment picker on
  the dashboard. Flat across every organisation rather than scoped to the
  caller's own one, matching how `assigned_to_id` on a report already
  works (there's no organisation-scoped view anywhere else yet).

## Reports API

- `POST /reports` — `{"description": ..., "category": ..., "latitude": ...,
  "longitude": ...}` → creates a report. Works anonymously; if a valid bearer
  token is sent, the report's `reporter_id` is set to that user.
- `GET /reports?status=<status>&category=<category>&created_after=<iso8601>&created_before=<iso8601>&search=<text>&mine=<bool>&limit=<n>&offset=<n>` —
  lists reports, newest first. All filters are optional and combine with AND;
  `created_after`/`created_before` compare against `created_at` and accept any
  ISO 8601 datetime. `search` is a case-insensitive substring match against
  `description` (a literal `%`/`_` in the search text is escaped, so it isn't
  treated as a wildcard). `mine=true` restricts the results to reports
  submitted by the caller (matched on `reporter_id`); it requires a valid
  bearer token (401 without one) and works for any role, not just staff.
- `GET /reports/{id}` — a single report with its photos and status history.
- `PATCH /reports/{id}` — `{"status": ..., "assigned_to_id": ..., "note": ...}`
  → updates a report's status and/or assignment. Org-staff/admin-only (403
  for anyone else). At least one of `status`/`assigned_to_id` is required;
  `assigned_to_id` must be an existing `org_staff` or `admin` user. A status
  change is recorded in `status_history` along with who made it and the
  optional note.

`category` is one of `blocked_path`, `missing_ramp`, `broken_lift`,
`missing_tactile_paving`, `inaccessible_entrance`, `other`.

- `GET /reports/stats` — `{"total": ..., "by_status": {...}, "by_category": {...},
  "avg_resolution_hours": ...}` → counts of all reports, broken down by
  status and by category (every enum value is present, even at 0), plus the
  average time from a report's creation to the *first* time it was marked
  `resolved` (in hours, rounded to 2 decimal places). `null` if no report has
  ever been resolved. A report that was resolved, reopened, and resolved
  again only counts its first resolution, not the latest one. Org-staff/
  admin-only.

- `POST /reports/{id}/photos` — multipart upload (`file` field). Accepts
  JPEG/PNG/WebP up to 10 MB; rejects anything else. The stored filename is
  always server-generated (never the client's), so there's no path-traversal
  risk from it.
- `GET /reports/{id}/photos/{photo_id}` — serves the photo file.

Uploaded files are written under `UPLOADS_STORAGE_PATH` (see `.env.example`;
defaults to `./data/uploads`, gitignored).

## Running locally (without Docker)

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # or .venv\Scripts\activate on Windows
pip install -r requirements-dev.txt
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`, with interactive docs at
`http://localhost:8000/docs`.

## Running tests

```bash
pytest
```

## Running via Docker Compose

From the repository root:

```bash
docker compose up backend db
```

## Database migrations

Migrations are managed with Alembic and read `DATABASE_URL` from the environment
(see `.env.example`), so the same command works locally or inside a container:

```bash
alembic upgrade head    # apply all pending migrations
alembic downgrade base  # roll back everything (local/dev use only)
alembic revision -m "describe the change"  # start a new migration
```

The initial migration (`alembic/versions/0001_initial_schema.py`) enables the PostGIS
extension and creates the `organisations`, `users`, `reports`, `report_photos`, and
`report_status_history` tables.
