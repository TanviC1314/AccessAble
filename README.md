# AccessAble – Accessibility Reporting & Resolution Platform

> **Project status: core reporting and triage flow work.** Anyone can sign up
> (or report anonymously), submit an accessibility barrier report with a
> category, description, map-picked location, and optional photo, and see it
> appear as a marker on the home-page map. Organisation accounts exist too:
> an admin (created via a local bootstrap script, not over the API) can
> create organisations and staff accounts, and staff/admins can sign in to a
> dashboard to list, filter (including a text search), paginate, and triage
> reports (status changes with a note, and assignment picked from a staff
> directory), with summary stat cards including average resolution time.
> Any signed-in user, reporters included, can change their own password and
> see just the reports they personally submitted. There is no
> organisation-scoped view yet — every org_staff/admin currently sees every
> report, not just their own organisation's — and Phase 4 (Analytics) still
> lacks a spatial "hotspot" view. Development is ongoing; see
> [`docs/roadmap.md`](docs/roadmap.md).

## The Problem

Physical accessibility barriers — a missing ramp, a broken lift, a blocked tactile
path, an entrance with no step-free access — are everywhere, but there is no common,
public way to report them, track whether they get fixed, or understand where they are
concentrated. People who rely on accessible infrastructure (wheelchair and mobility aid
users, people with visual, hearing, or cognitive disabilities, older adults, parents
with prams, and many others) are often left to discover barriers the hard way, with no
clear channel to flag the issue to the organisation responsible or to warn others.

Meanwhile, the organisations responsible for public and commercial spaces (local
councils, transport authorities, retail chains, universities, event venues) typically
have no structured, geospatial view of where accessibility issues exist across their
estate, making it hard to prioritise fixes, allocate budget, or demonstrate compliance
and progress over time.

## Project Vision

AccessAble aims to become a shared, map-based platform that connects the people who
encounter accessibility barriers with the organisations who can fix them — making
barriers visible, reports actionable, and progress measurable.

The long-term vision is a two-sided platform:

- **For the public:** a simple way to report an accessibility barrier with a photo,
  a location, and a short description, and to see the status of reports made by
  others nearby.
- **For organisations:** a management console to view reported issues on an
  interactive map, triage and assign them to resolution teams, track progress, and
  analyse patterns (e.g. recurring issue types, high-density problem areas) to inform
  longer-term accessibility investment.

## Proposed Solution

AccessAble will be built as a web application with a geospatially-aware backend, so
that every accessibility report is tied to a precise location and can be queried,
clustered, and visualised on a map alongside other reports.

At a high level, the planned solution consists of:

1. **A public reporting interface** where anyone can submit a report: photo(s),
   location (via device GPS or manual map pin), a category, and a description.
2. **An interactive map view** showing reported issues, filterable by status,
   category, and area.
3. **An organisation dashboard** for managing incoming reports: triaging, assigning
   a report to a team or individual, updating its status, and leaving internal notes.
4. **A geospatial data layer** (PostgreSQL + PostGIS) so that reports, venues, and
   organisational boundaries can all be queried and related to each other spatially
   (e.g. "all open reports within this council's boundary").
5. **An analytics layer** (planned) summarising report volumes, resolution times, and
   problem hotspots to help organisations prioritise work.

## Main Features

### Planned for the initial product (core features)

- Public accessibility barrier reporting with photo upload and location tagging.
- Interactive map of reported issues (MapLibre/Leaflet) with filtering by status,
  category, and location.
- Organisation accounts with a management dashboard for incoming reports.
- Report lifecycle management: triage → assign → in progress → resolved.
- Role-based access (public reporter vs. organisation staff vs. administrator).
- Basic reporting/analytics on report volumes and resolution times.

### Planned AI functionality (future features — not yet implemented)

These are **design goals for a later phase** of the project and are **not present in
this repository today**:

- **Automatic issue classification** — using the report description/photo to suggest
  a category (e.g. "broken ramp", "blocked path", "missing tactile paving").
- **Duplicate detection** — identifying when a new report is likely describing the
  same barrier as an existing open report in the same area, to avoid duplicate work.
- **Severity recommendation** — suggesting a priority/severity level for a new report
  based on its content and context, to help organisations triage faster.

No AI models, pipelines, or endpoints currently exist in the codebase. These items are
recorded here as roadmap items; see [`docs/roadmap.md`](docs/roadmap.md).

## Technology Stack

| Layer | Technology | Notes |
|---|---|---|
| Frontend | React + TypeScript + Vite | Report submission, public map, and an organisation login + triage dashboard are all functional |
| Mapping | MapLibre GL JS | Home page and dashboard plot real reports from the API; no clustering yet |
| Backend | Python + FastAPI | Auth, organisation/staff provisioning, and a reports API (create/list/get/photo/triage) exist |
| Database | PostgreSQL + PostGIS | Schema, migration, and real reads/writes via the reports API |
| Dev environment | Docker + Docker Compose | `docker compose up` runs all three services |

See [`backend/README.md`](backend/README.md) and [`frontend/README.md`](frontend/README.md)
for exactly what exists in each, and [`docs/roadmap.md`](docs/roadmap.md) for what's next.

## Repository Structure

```
AccessAble/
├── frontend/           # React + TypeScript + Vite application
├── backend/            # Python + FastAPI application
├── docs/               # Architecture notes, roadmap, and other project documentation
├── infra/              # Docker and infrastructure-related configuration
├── docker-compose.yml  # Local development orchestration (frontend, backend, database)
├── .env.example        # Placeholder environment configuration — copy to .env
├── CONTRIBUTING.md     # Development guidelines
└── README.md           # This file
```

See [`docs/architecture.md`](docs/architecture.md) for the planned system architecture
and [`docs/roadmap.md`](docs/roadmap.md) for the development roadmap, including the
future AI features described above.

## Getting Started

The frontend and backend scaffolding exist, but the two are not yet wired together
with real features (no report submission or dashboard endpoints yet — see
[`docs/roadmap.md`](docs/roadmap.md)). To run what's here:

```bash
cp .env.example .env
docker compose up
```

- Backend: `http://localhost:8000` (interactive docs at `/docs`)
- Frontend: `http://localhost:5173`
- Database: PostgreSQL + PostGIS on `localhost:5432`

Apply database migrations once the containers are up:

```bash
docker compose exec backend alembic upgrade head
```

See [`backend/README.md`](backend/README.md) and [`frontend/README.md`](frontend/README.md)
for running each half without Docker, and [`CONTRIBUTING.md`](CONTRIBUTING.md) for
development guidelines.

## License

No license has been chosen yet. A license will be added before the first functional
release.
