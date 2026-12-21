"""Request/response shapes for auth and user endpoints."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.models.user import UserRole


class UserCreate(BaseModel):
    """Public signup payload. There is deliberately no `role` or
    `organisation_id` field here: anyone who signs up becomes a plain
    reporter. Organisation-staff and admin accounts are provisioned out of
    band (see app/api/routes/organisations.py) rather than self-assigned at
    signup."""

    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class PasswordChange(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8, max_length=128)


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    role: UserRole
    organisation_id: int | None
    created_at: datetime


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
