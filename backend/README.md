# Backend

Python + FastAPI service, backed by PostgreSQL + PostGIS for geospatial queries.

## Status

The application skeleton (FastAPI app factory, config, health check) and the initial
data model (organisations, users, reports, report photos, report status history) with
an Alembic migration both exist. Real resource endpoints (creating/listing reports,
organisation login, etc.) are not implemented yet. See
[`../docs/architecture.md`](../docs/architecture.md) and
[`../docs/roadmap.md`](../docs/roadmap.md) for the planned design and build order.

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
