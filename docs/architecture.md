# Architecture (planned)

This document describes the **intended** architecture for AccessAble. Nothing
described here is implemented yet — this is a design reference to guide upcoming
development, not a description of current code.

## High-Level Overview

```
┌──────────────────┐        HTTPS/REST        ┌──────────────────┐
│  Frontend (SPA)   │ ───────────────────────▶ │  Backend (API)    │
│  React + TS + Vite│ ◀─────────────────────── │  Python + FastAPI │
│  MapLibre/Leaflet │                           └─────────┬────────┘
└──────────────────┘                                      │
                                                            │ SQL (geospatial)
                                                            ▼
                                                  ┌──────────────────┐
                                                  │ PostgreSQL        │
                                                  │ + PostGIS         │
                                                  └──────────────────┘
```

## Components

### Frontend

- React + TypeScript single-page application, built with Vite.
- Renders the public reporting form and the interactive map (MapLibre or Leaflet).
- Calls the backend REST API for all data; no direct database access.
- Organisation dashboard will be a distinct set of authenticated routes within the
  same frontend application (or a separate app, to be decided as the project grows).

### Backend

- Python + FastAPI application exposing a REST API.
- Responsible for authentication/authorisation, validating and storing reports,
  managing organisations and users, and serving map/query data.
- Will own all writes to the database; the frontend never talks to PostgreSQL
  directly.

### Database

- PostgreSQL with the PostGIS extension for geospatial data types and queries
  (e.g. storing report locations as points, querying reports within an
  organisation's service area, clustering nearby reports).
- Core entities expected to include: `users`, `organisations`, `reports`,
  `report_photos`, `report_status_history`, and `report_categories` — exact schema
  to be finalised when the backend is scaffolded.

### Infrastructure

- Docker Compose for local development (database, backend, frontend running
  together).
- Deployment infrastructure (hosting, CI/CD, production database) is not yet
  decided and will be documented here once chosen.

## Planned AI Components (future phase)

The following are **design intentions only** — no models, pipelines, or services
exist yet:

- **Issue classification** — a model or heuristic that reads a report's description
  (and possibly its photo) and suggests a category.
- **Duplicate detection** — a similarity check (likely combining location proximity
  and text/photo similarity) that flags a new report as a possible duplicate of an
  existing open report.
- **Severity recommendation** — a model or rules engine that suggests a priority
  level for triage, based on report content and context.

These would most likely be implemented as a separate service or module called by
the FastAPI backend, rather than embedded directly in request handlers, so they can
be developed and evaluated independently of the core reporting flow. This is a
direction, not a commitment to a specific design.

## Open Questions

- ~~Authentication approach for organisation accounts~~ — resolved: JWT
  bearer tokens (same as reporter auth). Org-staff/admin accounts are
  provisioned by an existing admin (`POST /organisations/{id}/staff`); the
  very first admin is created by a local script
  (`app/scripts/create_admin.py`), never over HTTP.
- **Organisation service areas / geographic scoping.** The data model has no
  concept of an organisation "owning" a region, so the dashboard currently
  shows every report to every org_staff/admin rather than one scoped to their
  organisation. Resolving this needs a design decision (a geofence per
  organisation? report-to-organisation assignment instead of a region? both?)
  before the dashboard's map/list can be properly scoped.
- Photo storage: local disk vs. object storage (e.g. S3-compatible) from the start.
- Whether the organisation dashboard is part of the same frontend app or separate.

See [`roadmap.md`](roadmap.md) for how these questions map to development phases.
