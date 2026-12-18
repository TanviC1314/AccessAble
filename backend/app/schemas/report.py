"""Request/response shapes for the reports API.

Location is exchanged as plain `latitude`/`longitude` floats over the API; the
PostGIS `POINT` geometry is an internal storage detail (see
app/models/report.py), converted at the edges in app/api/routes/reports.py.
"""

from datetime import datetime

from geoalchemy2.shape import to_shape
from pydantic import BaseModel, ConfigDict, Field

from app.models.report import Report, ReportCategory, ReportStatus


class ReportCreate(BaseModel):
    description: str = Field(min_length=1, max_length=2000)
    category: ReportCategory = ReportCategory.OTHER
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)


class ReportPhotoRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    storage_path: str
    uploaded_at: datetime


class ReportRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    description: str
    category: ReportCategory
    status: ReportStatus
    latitude: float
    longitude: float
    reporter_id: int | None
    created_at: datetime
    photos: list[ReportPhotoRead] = []

    @classmethod
    def from_report(cls, report: Report) -> "ReportRead":
        """`from_attributes` can't populate this directly: `latitude`/
        `longitude` aren't real attributes on Report, they're derived from
        its PostGIS `location` column."""
        point = to_shape(report.location)
        return cls(
            id=report.id,
            description=report.description,
            category=report.category,
            status=report.status,
            latitude=point.y,
            longitude=point.x,
            reporter_id=report.reporter_id,
            created_at=report.created_at,
            photos=[ReportPhotoRead.model_validate(p) for p in report.photos],
        )
