import os
import tempfile
from pathlib import Path

# point the app at a throwaway database before it is imported
_tmp = Path(tempfile.mkdtemp(prefix="mzee-test-"))
os.environ["MZEE_DB_URL"] = f"sqlite:///{_tmp / 'test.db'}"
os.environ["MZEE_AUTOSEED"] = "0"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlmodel import Session as DB  # noqa: E402

from app.db import engine, reset_db  # noqa: E402
from app.main import app  # noqa: E402
from app.seed import reset_and_seed  # noqa: E402


@pytest.fixture
def db():
    reset_db()
    with DB(engine) as session:
        yield session


@pytest.fixture
def seeded_db():
    reset_and_seed()
    with DB(engine) as session:
        yield session


@pytest.fixture
def client():
    reset_and_seed()
    with TestClient(app) as c:
        yield c
