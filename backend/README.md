# Backend

Python + FastAPI service, backed by PostgreSQL + PostGIS for geospatial queries.

## Status

The application skeleton exists (FastAPI app factory, config, health check) but the
real data models, database connection, and resource endpoints (reports,
organisations, users) are not implemented yet. See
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
