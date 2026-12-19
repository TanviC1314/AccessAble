"""Top-level API router; resource routers (reports, organisations, ...) attach here
as they are built."""

from fastapi import APIRouter

from app.api.routes import auth, health, organisations, reports

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(auth.router)
api_router.include_router(reports.router)
api_router.include_router(organisations.router)
