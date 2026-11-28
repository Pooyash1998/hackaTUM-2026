import os
from collections.abc import Iterator
from pathlib import Path

from sqlmodel import Session, SQLModel, create_engine

DEFAULT_DB = Path(__file__).resolve().parent.parent / "mzee.db"
DB_URL = os.environ.get("MZEE_DB_URL", f"sqlite:///{DEFAULT_DB}")

engine = create_engine(DB_URL, connect_args={"check_same_thread": False})


def create_db() -> None:
    from app import models  # noqa: F401  register tables

    SQLModel.metadata.create_all(engine)


def reset_db() -> None:
    from app import models  # noqa: F401

    SQLModel.metadata.drop_all(engine)
    SQLModel.metadata.create_all(engine)


def get_session() -> Iterator[Session]:
    with Session(engine) as session:
        yield session
