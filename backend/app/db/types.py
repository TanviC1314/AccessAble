"""Shared column-type helpers."""

import enum
from typing import TypeVar

from sqlalchemy import Enum

E = TypeVar("E", bound=enum.Enum)


def str_enum(enum_cls: type[E], name: str) -> Enum:
    """A Postgres ENUM column that stores each member's `.value` (e.g. "reporter")
    rather than SQLAlchemy's default of its `.name` (e.g. "REPORTER"). The values
    must match what the Alembic migration created the Postgres enum type with.
    """
    return Enum(enum_cls, name=name, values_callable=lambda cls: [e.value for e in cls])
