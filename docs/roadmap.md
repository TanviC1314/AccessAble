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
      panel with a status/assignment form; assignment is picked by email
      from a dropdown backed by `GET /organisations/staff` (added after a
      staff-directory endpoint existed - falls back to a plain user-ID input
      if that list fails to load), plus an "assign to me" shortcut.
- [ ] ~~Map view scoped to an organisation's reports/area~~ — simplified to
      an unscoped map (every report, same as the public map) rather than
      built as originally scoped: the data model has no concept of an
      organisation's service area yet. See the architecture doc's Open
      Questions for what resolving this needs.
- [x] Basic filtering (status, category, date range), on both the backend
      (`GET /reports` query params) and the dashboard's filter controls. Since
      extended with a case-insensitive description search and `GET
      /reports`-backed pagination ("Load more", 50 at a time) on the
      dashboard list.
- [x] Not originally itemized: a staff directory (`GET /organisations/staff`,
      open to any org_staff/admin) backing the assignment dropdown above; a
      self-service `POST /auth/change-password` and an `/account` settings
      page for any signed-in user; a `/my-reports` page (any signed-in user,
      not staff-only) listing just the reports that user personally
      submitted, via a new `mine=true` filter on `GET /reports`; and a
      client-side "Export CSV" button on the dashboard.

## Phase 4 — Analytics

- [x] Report volume and resolution-time summaries for organisations.
      `GET /reports/stats`: total + counts by status and by category, plus
      `avg_resolution_hours` (time from creation to the *first* time a
      report was marked resolved, averaged across every report ever
      resolved; `null` if none has been). Shown on the dashboard as summary
      cards.
- [ ] Visualisation of problem "hotspots" using PostGIS spatial queries.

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
