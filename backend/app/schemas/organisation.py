"""Request/response shapes for organisation and staff provisioning.

Both endpoints that use these are admin-only (see
app/api/routes/organisations.py) — there is no public way to create an
organisation or an org_staff account.
"""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class OrganisationCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)


class OrganisationRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    created_at: datetime


class StaffCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
