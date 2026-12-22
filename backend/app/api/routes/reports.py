"""Create, list, and fetch accessibility reports, and their photos.

Submitting a report works anonymously or signed in (the reporter_id is set
when a valid token is presented). Triaging a report (status/assignment) is
restricted to organisation staff and admins.
"""

import uuid
from datetime import datetime
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from fastapi.responses import FileResponse
from geoalchemy2.shape import from_shape
from shapely.geometry import Point
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.api.deps import get_current_user_optional, require_roles
from app.core.config import settings
from app.db.session import get_db
from app.models.report import (
    Report,
    ReportCategory,
    ReportPhoto,
    ReportStatus,
    ReportStatusHistory,
)
from app.models.user import User, UserRole
from app.schemas.report import (
    ReportCreate,
    ReportPhotoRead,
    ReportRead,
    ReportStatsRead,
    ReportUpdate,
)

router = APIRouter(prefix="/reports", tags=["reports"])

_staff_or_admin = require_roles(UserRole.ORG_STAFF, UserRole.ADMIN)

_ALLOWED_PHOTO_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}
_MAX_PHOTO_BYTES = 10 * 1024 * 1024  # 10 MB


def _uploads_root() -> Path:
    return Path(settings.uploads_storage_path)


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
    category: ReportCategory | None = Query(default=None),
    created_after: datetime | None = Query(default=None),
    created_before: datetime | None = Query(default=None),
    search: str | None = Query(default=None, max_length=200),
    mine: bool = Query(default=False),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    current_user: User | None = Depends(get_current_user_optional),
) -> list[ReportRead]:
    if mine and current_user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Sign in to filter by your own reports",
        )

    stmt = (
        select(Report)
        .options(selectinload(Report.photos), selectinload(Report.status_history))
        .order_by(Report.created_at.desc())
        .offset(offset)
        .limit(limit)
    )
    if mine:
        stmt = stmt.where(Report.reporter_id == current_user.id)
    if status_filter is not None:
        stmt = stmt.where(Report.status == status_filter)
    if category is not None:
        stmt = stmt.where(Report.category == category)
    if created_after is not None:
        stmt = stmt.where(Report.created_at >= created_after)
    if created_before is not None:
        stmt = stmt.where(Report.created_at <= created_before)
    if search:
        # ILIKE with escaped wildcards: a literal "%"/"_" in the search term
        # shouldn't act as a wildcard, and this is a simple substring search,
        # not a user-facing pattern-matching feature.
        escaped = search.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
        stmt = stmt.where(Report.description.ilike(f"%{escaped}%"))

    reports = db.scalars(stmt).all()
    return [ReportRead.from_report(report) for report in reports]


@router.get("/stats", response_model=ReportStatsRead)
def get_report_stats(
    db: Session = Depends(get_db),
    _staff: User = Depends(_staff_or_admin),
) -> ReportStatsRead:
    # This has to be registered before GET /{report_id}, or FastAPI would try
    # to parse "stats" as that route's int report_id and 422 instead.
    total = db.scalar(select(func.count()).select_from(Report)) or 0

    status_counts = dict(
        db.execute(select(Report.status, func.count()).group_by(Report.status)).all()
    )
    category_counts = dict(
        db.execute(select(Report.category, func.count()).group_by(Report.category)).all()
    )

    # Resolution time is measured from Report.created_at to the *first* time
    # a report's status history shows "resolved" (func.min, in case it was
    # resolved, reopened, and resolved again) - not the most recent status
    # change, which could be something else entirely.
    first_resolved = (
        select(
            ReportStatusHistory.report_id,
            func.min(ReportStatusHistory.changed_at).label("resolved_at"),
        )
        .where(ReportStatusHistory.status == ReportStatus.RESOLVED)
        .group_by(ReportStatusHistory.report_id)
        .subquery()
    )
    avg_resolution_seconds = db.scalar(
        select(func.avg(func.extract("epoch", first_resolved.c.resolved_at - Report.created_at)))
        .select_from(Report)
        .join(first_resolved, first_resolved.c.report_id == Report.id)
    )
    avg_resolution_hours = (
        round(avg_resolution_seconds / 3600, 2) if avg_resolution_seconds is not None else None
    )

    return ReportStatsRead(
        total=total,
        by_status={s.value: status_counts.get(s, 0) for s in ReportStatus},
        by_category={c.value: category_counts.get(c, 0) for c in ReportCategory},
        avg_resolution_hours=avg_resolution_hours,
    )


@router.get("/{report_id}", response_model=ReportRead)
def get_report(report_id: int, db: Session = Depends(get_db)) -> ReportRead:
    report = db.scalar(
        select(Report)
        .options(selectinload(Report.photos), selectinload(Report.status_history))
        .where(Report.id == report_id)
    )
    if report is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Report not found"
        )
    return ReportRead.from_report(report)


@router.patch("/{report_id}", response_model=ReportRead)
def update_report(
    report_id: int,
    update_in: ReportUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(_staff_or_admin),
) -> ReportRead:
    if update_in.status is None and update_in.assigned_to_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Provide at least one of status or assigned_to_id",
        )

    report = db.scalar(
        select(Report)
        .options(selectinload(Report.photos), selectinload(Report.status_history))
        .where(Report.id == report_id)
    )
    if report is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Report not found"
        )

    if update_in.assigned_to_id is not None:
        assignee = db.get(User, update_in.assigned_to_id)
        if assignee is None or assignee.role not in (
            UserRole.ORG_STAFF,
            UserRole.ADMIN,
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="assigned_to_id must be an existing org_staff or admin user",
            )
        report.assigned_to_id = assignee.id

    if update_in.status is not None:
        report.status = update_in.status
        db.add(
            ReportStatusHistory(
                report_id=report.id,
                status=update_in.status,
                changed_by_id=current_user.id,
                note=update_in.note,
            )
        )

    db.commit()
    db.refresh(report)
    return ReportRead.from_report(report)


@router.post(
    "/{report_id}/photos",
    response_model=ReportPhotoRead,
    status_code=status.HTTP_201_CREATED,
)
async def upload_report_photo(
    report_id: int, file: UploadFile = File(...), db: Session = Depends(get_db)
) -> ReportPhoto:
    report = db.get(Report, report_id)
    if report is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Report not found"
        )

    extension = _ALLOWED_PHOTO_TYPES.get(file.content_type or "")
    if extension is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file type; use JPEG, PNG, or WebP",
        )

    contents = await file.read()
    if len(contents) > _MAX_PHOTO_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File too large (max 10 MB)",
        )

    # The stored filename is always generated here, never taken from the
    # client, so there is no path-traversal or overwrite risk from it.
    relative_path = Path("reports") / str(report_id) / f"{uuid.uuid4().hex}{extension}"
    absolute_path = _uploads_root() / relative_path
    absolute_path.parent.mkdir(parents=True, exist_ok=True)
    absolute_path.write_bytes(contents)

    # .as_posix(), not str(), so the stored path is forward-slashed regardless
    # of the host OS this happens to run on (this runs on Windows in local
    # dev, Linux in Docker/production).
    photo = ReportPhoto(report_id=report_id, storage_path=relative_path.as_posix())
    db.add(photo)
    db.commit()
    db.refresh(photo)
    return photo


@router.get("/{report_id}/photos/{photo_id}")
def get_report_photo(report_id: int, photo_id: int, db: Session = Depends(get_db)):
    photo = db.scalar(
        select(ReportPhoto).where(
            ReportPhoto.id == photo_id, ReportPhoto.report_id == report_id
        )
    )
    if photo is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Photo not found"
        )

    absolute_path = _uploads_root() / photo.storage_path
    if not absolute_path.is_file():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Photo file missing"
        )
    return FileResponse(absolute_path)
