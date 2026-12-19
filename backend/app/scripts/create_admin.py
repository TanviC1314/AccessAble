"""One-off script to create the very first admin account.

There is intentionally no API endpoint for this: admin and org_staff accounts
are created by an existing admin (see POST /organisations/{id}/staff), and the
first admin has to come from somewhere outside that chain. Run this locally
or inside the backend container, never over HTTP:

    docker compose exec backend python -m app.scripts.create_admin --email admin@example.com

Omit --password to be prompted for it, so it never ends up in shell history.
"""

import argparse
import getpass
import sys

from sqlalchemy import select

from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models.user import User, UserRole


def create_admin(email: str, password: str) -> None:
    db = SessionLocal()
    try:
        existing = db.scalar(select(User).where(User.email == email))
        if existing is not None:
            print(
                f"A user with email {email!r} already exists "
                f"(id={existing.id}, role={existing.role.value}); not changing it.",
                file=sys.stderr,
            )
            raise SystemExit(1)

        admin = User(
            email=email,
            hashed_password=hash_password(password),
            role=UserRole.ADMIN,
        )
        db.add(admin)
        db.commit()
        db.refresh(admin)
        print(f"Created admin user id={admin.id} email={admin.email}")
    finally:
        db.close()


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--email", required=True)
    parser.add_argument("--password", help="Omit to be prompted (recommended).")
    args = parser.parse_args()

    password = args.password or getpass.getpass("Password: ")
    if len(password) < 8:
        print("Password must be at least 8 characters.", file=sys.stderr)
        raise SystemExit(1)

    create_admin(args.email, password)


if __name__ == "__main__":
    main()
