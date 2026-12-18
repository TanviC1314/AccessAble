"""Create, list, and fetch accessibility reports.

Submitting a report works anonymously or signed in (the reporter_id is set
when a valid token is presented). Triage/assignment/status changes are an
organisation-dashboard feature and are not implemented here yet.
"""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from geoalchemy2.shape import from_shape
from shapely.geometry import Point
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.api.deps import get_current_user_optional
from app.db.session import get_db
from app.models.report import Report, ReportStatus
from app.models.user import User
from app.schemas.report import ReportCreate, ReportRead

router = APIRouter(prefix="/reports", tags=["reports"])


@router.post("", response_model=ReportRead, status_code=status.HTTP_201_CREATED)
def create_report(
    report_in: ReportCreate,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_current_user_optional),
) -> ReportRead:
    report = Report(
        description=report_in.description,
        category=report_in.category,
        location=from_shape(
            Point(report_in.longitude, report_in.latitude), srid=4326
        ),
        reporter_id=current_user.id if current_user else None,
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return ReportRead.from_report(report)


@router.get("", response_model=list[ReportRead])
def list_reports(
    db: Session = Depends(get_db),
    status_filter: ReportStatus | None = Query(default=None, alias="status"),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
) -> list[ReportRead]:
    stmt = (
        select(Report)
        .options(selectinload(Report.photos))
        .order_by(Report.created_at.desc())
        .offset(offset)
        .limit(limit)
    )
    if status_filter is not None:
        stmt = stmt.where(Report.status == status_filter)

    reports = db.scalars(stmt).all()
    return [ReportRead.from_report(report) for report in reports]


@router.get("/{report_id}", response_model=ReportRead)
def get_report(report_id: int, db: Session = Depends(get_db)) -> ReportRead:
    report = db.scalar(
        select(Report)
        .options(selectinload(Report.photos))
        .where(Report.id == report_id)
    )
    if report is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Report not found"
        )
    return ReportRead.from_report(report)
