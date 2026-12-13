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

- [ ] Scaffold FastAPI project structure (app, routers, models, config).
- [ ] Set up PostgreSQL + PostGIS connection and initial migrations.
- [ ] Define core data models: users, organisations, reports, report photos,
      categories, status history.
- [ ] Basic authentication (public reporter vs. organisation user roles).

## Phase 2 — Core Frontend Foundation

- [ ] Scaffold React + TypeScript + Vite project.
- [ ] Public report submission form (photo upload, location picker, category,
      description).
- [ ] Interactive map (MapLibre or Leaflet) rendering reports from the API.

## Phase 3 — Organisation Dashboard

- [ ] Organisation login and authenticated routes.
- [ ] Report list and detail views with status and assignment management.
- [ ] Map view scoped to an organisation's reports/area.
- [ ] Basic filtering (status, category, date range).

## Phase 4 — Analytics

- [ ] Report volume and resolution-time summaries for organisations.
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
