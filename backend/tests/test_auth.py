from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.db.base_class import Base
from app.db.session import get_db
from app.main import app
from app.models.organisation import Organisation
from app.models.user import User

# SQLite has no PostGIS, so these tests create only the tables auth touches
# (users, organisations) rather than the full metadata (which includes
# reports.location, a PostGIS geometry column).
engine = create_engine(
    "sqlite:///:memory:",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(autouse=True)
def _reset_database() -> Generator[None, None, None]:
    Base.metadata.create_all(
        bind=engine, tables=[Organisation.__table__, User.__table__]
    )
    yield
    Base.metadata.drop_all(
        bind=engine, tables=[Organisation.__table__, User.__table__]
    )


def _override_get_db() -> Generator[Session, None, None]:
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = _override_get_db
client = TestClient(app)


def test_signup_creates_a_reporter() -> None:
    response = client.post(
        "/auth/signup",
        json={"email": "reporter@example.com", "password": "correct-horse"},
    )
    assert response.status_code == 201
    body = response.json()
    assert body["email"] == "reporter@example.com"
    assert body["role"] == "reporter"
    assert "password" not in body
    assert "hashed_password" not in body


def test_signup_rejects_duplicate_email() -> None:
    payload = {"email": "dup@example.com", "password": "correct-horse"}
    assert client.post("/auth/signup", json=payload).status_code == 201
    response = client.post("/auth/signup", json=payload)
    assert response.status_code == 400


def test_login_then_me_round_trip() -> None:
    client.post(
        "/auth/signup",
        json={"email": "login@example.com", "password": "correct-horse"},
    )

    login_response = client.post(
        "/auth/login",
        data={"username": "login@example.com", "password": "correct-horse"},
    )
    assert login_response.status_code == 200
    token = login_response.json()["access_token"]

    me_response = client.get(
        "/auth/me", headers={"Authorization": f"Bearer {token}"}
    )
    assert me_response.status_code == 200
    assert me_response.json()["email"] == "login@example.com"


def test_login_rejects_wrong_password() -> None:
    client.post(
        "/auth/signup",
        json={"email": "wrongpass@example.com", "password": "correct-horse"},
    )
    response = client.post(
        "/auth/login",
        data={"username": "wrongpass@example.com", "password": "incorrect"},
    )
    assert response.status_code == 401


def test_me_requires_a_token() -> None:
    assert client.get("/auth/me").status_code == 401


def test_me_rejects_a_garbage_token() -> None:
    response = client.get(
        "/auth/me", headers={"Authorization": "Bearer not-a-real-token"}
    )
    assert response.status_code == 401
