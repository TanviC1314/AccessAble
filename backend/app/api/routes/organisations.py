"""Organisation and organisation-staff provisioning.

Everything here is admin-only. There is deliberately no public or
org-staff-accessible way to create an organisation or a staff account — see
app/scripts/create_admin.py for how the very first admin account is created
(a local script, not an API endpoint, so there is no bootstrap hole).
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import require_roles
from app.core.security import hash_password
from app.db.session import get_db
from app.models.organisation import Organisation
from app.models.user import User, UserRole
from app.schemas.organisation import OrganisationCreate, OrganisationRead, StaffCreate
from app.schemas.user import UserRead

router = APIRouter(prefix="/organisations", tags=["organisations"])

_admin_only = require_roles(UserRole.ADMIN)
_staff_or_admin = require_roles(UserRole.ORG_STAFF, UserRole.ADMIN)


@router.post(
    "", response_model=OrganisationRead, status_code=status.HTTP_201_CREATED
)
def create_organisation(
    org_in: OrganisationCreate,
    db: Session = Depends(get_db),
    _admin: User = Depends(_admin_only),
) -> Organisation:
    org = Organisation(name=org_in.name)
    db.add(org)
    db.commit()
    db.refresh(org)
    return org


@router.get("", response_model=list[OrganisationRead])
def list_organisations(
    db: Session = Depends(get_db), _admin: User = Depends(_admin_only)
) -> list[Organisation]:
    return list(db.scalars(select(Organisation).order_by(Organisation.name)).all())


@router.get("/staff", response_model=list[UserRead])
def list_staff(
    db: Session = Depends(get_db), _staff: User = Depends(_staff_or_admin)
) -> list[User]:
    # Flat across every organisation, not scoped to the caller's own one:
    # there is no organisation-scoped view anywhere else yet (every
    # org_staff/admin already sees every report), and assigned_to_id on a
    # report isn't restricted to the report's organisation either, so a
    # staff-only directory would be inconsistent with how assignment
    # actually works today.
    staff = db.scalars(
        select(User)
        .where(User.role.in_([UserRole.ORG_STAFF, UserRole.ADMIN]))
        .order_by(User.email)
    ).all()
    return list(staff)


@router.post(
    "/{organisation_id}/staff",
    response_model=UserRead,
    status_code=status.HTTP_201_CREATED,
)
def create_staff_account(
    organisation_id: int,
    staff_in: StaffCreate,
    db: Session = Depends(get_db),
    _admin: User = Depends(_admin_only),
) -> User:
    org = db.get(Organisation, organisation_id)
    if org is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Organisation not found"
        )

    existing = db.scalar(select(User).where(User.email == staff_in.email))
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    staff = User(
        email=staff_in.email,
        hashed_password=hash_password(staff_in.password),
        role=UserRole.ORG_STAFF,
        organisation_id=organisation_id,
    )
    db.add(staff)
    db.commit()
    db.refresh(staff)
    return staff
