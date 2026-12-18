"""Shared FastAPI dependencies for authentication and authorisation."""

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.core.security import decode_access_token
from app.db.session import get_db
from app.models.user import User, UserRole

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")
_oauth2_scheme_optional = OAuth2PasswordBearer(tokenUrl="/auth/login", auto_error=False)

_credentials_exception = HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail="Could not validate credentials",
    headers={"WWW-Authenticate": "Bearer"},
)


def get_current_user(
    token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)
) -> User:
    try:
        payload = decode_access_token(token)
    except jwt.InvalidTokenError:
        raise _credentials_exception

    user_id = payload.get("sub")
    if user_id is None:
        raise _credentials_exception

    user = db.get(User, int(user_id))
    if user is None:
        raise _credentials_exception
    return user


def get_current_user_optional(
    token: str | None = Depends(_oauth2_scheme_optional),
    db: Session = Depends(get_db),
) -> User | None:
    """Like get_current_user, but returns None instead of raising when there is
    no (or an invalid) token — for endpoints that allow anonymous use, such as
    submitting a report, but still attribute it to a user when logged in."""
    if token is None:
        return None
    try:
        payload = decode_access_token(token)
    except jwt.InvalidTokenError:
        return None

    user_id = payload.get("sub")
    if user_id is None:
        return None
    return db.get(User, int(user_id))


def require_roles(*allowed_roles: UserRole):
    """Dependency factory restricting a route to the given roles, e.g.
    `Depends(require_roles(UserRole.ORG_STAFF, UserRole.ADMIN))`."""

    def dependency(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not enough permissions",
            )
        return current_user

    return dependency
