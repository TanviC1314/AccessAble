"""ORM models. Import them here so Alembic autogenerate can discover all tables."""

from app.models.organisation import Organisation
from app.models.report import Report, ReportPhoto, ReportStatusHistory
from app.models.user import User

__all__ = [
    "Organisation",
    "Report",
    "ReportPhoto",
    "ReportStatusHistory",
    "User",
]
