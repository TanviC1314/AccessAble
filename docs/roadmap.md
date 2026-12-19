# Development Roadmap (planned)

This roadmap describes the intended order of development for AccessAble. It is a
planning document, not a changelog — nothing below is implemented yet. It will be
updated as work progresses and priorities shift.

## Phase 0 — Project Foundation (current)

- [x] Repository structure (`frontend/`, `backend/`, `docs/`, `infra/`).
- [x] README describing the problem, vision, and technology stack.
- [x] `.gitignore`, `.env.example`, and base Docker Compose configuration.
- [x] Contribution guidelines.
- [ ] License selection.

## Phase 1 — Core Backend Foundation

- [x] Scaffold FastAPI project structure (app, routers, models, config).
- [x] Set up PostgreSQL + PostGIS connection and initial migrations.
- [x] Define core data models: users, organisations, reports, report photos,
      categories, status history.
- [x] Basic authentication: signup/login/me with JWTs, and a `require_roles`
      dependency so routes can be restricted by role. Signup only ever
      creates a `reporter` account; there is still no (safe) way to
      provision an `org_staff` or `admin` account — that needs its own
      design (e.g. an invite flow) before Phase 3's dashboard can enforce it.

## Phase 2 — Core Frontend Foundation

- [x] Scaffold React + TypeScript + Vite project.
- [x] Public report submission form (photo upload, location picker, category,
      description). Required a backend reports API (create, list, get,
      photo upload) that wasn't originally scoped as its own phase — added
      alongside this rather than treated as a separate step.
- [x] Interactive map (MapLibre) rendering reports from the API. No
      clustering or filtering yet — every report in GET /reports is plotted.

## Phase 3 — Organisation Dashboard

- [x] Organisation login and authenticated routes. Needed admin/staff
      provisioning first (not originally its own phase item): `POST
      /organisations`, `POST /organisations/{id}/staff` (admin-only), and a
      local `create_admin` script as the one bootstrap path, since the public
      signup endpoint still only ever creates `reporter` accounts.
- [x] Report list and detail views with status and assignment management.
      Backend: `PATCH /reports/{id}` (org-staff/admin-only), recording status
      changes to `report_status_history`. Frontend: dashboard list + detail
      panel with a status/assignment form; assignment is by user ID (no
      staff-directory endpoint yet) plus an "assign to me" shortcut.
- [ ] ~~Map view scoped to an organisation's reports/area~~ — simplified to
      an unscoped map (every report, same as the public map) rather than
      built as originally scoped: the data model has no concept of an
      organisation's service area yet. See the architecture doc's Open
      Questions for what resolving this needs.
- [x] Basic filtering (status, category, date range), on both the backend
      (`GET /reports` query params) and the dashboard's filter controls.

## Phase 4 — Analytics

- [ ] Report volume and resolution-time summaries for organisations. A small
      first slice exists: `GET /reports/stats` (total + counts by status and
      by category) and dashboard summary cards. Resolution-time summaries
      (e.g. average time-to-resolved) are not built yet.
- [ ] Visualisation of problem "hotspots" using PostGIS spatial queries.
- [x] Not originally itemized, added alongside the stats work: case-insensitive
      description search (`GET /reports?search=...`), wired into the
      dashboard as a debounced text filter alongside status/category/date.

## Phase 5 — AI-Assisted Features (future, not yet scoped in detail)

These are planned capabilities, to be scoped properly once the core platform (Phases
1–4) exists and there is real report data to design against. None of this exists
today:

- [ ] **Issue classification** — suggest a report category automatically from its
      description/photo.
- [ ] **Duplicate detection** — flag likely duplicate reports in the same area.
- [ ] **Severity recommendation** — suggest a triage priority for new reports.

Each of these will need its own design discussion (approach, data requirements,
evaluation method) before implementation begins, and will be tracked as separate
issues when that time comes.

## Non-Goals (for now)

- Native mobile apps (the web app is expected to be mobile-responsive instead).
- Multi-language support (may be revisited post-launch).
- Public API for third-party integrations (may be revisited post-launch).
