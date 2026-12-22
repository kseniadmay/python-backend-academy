from collections.abc import Iterator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from backend.app.core.rate_limit import rate_limiter
from backend.app.core.security import hash_password
from backend.app.main import create_app

TEST_ADMIN_USER = 'admin'
TEST_ADMIN_PASSWORD = 'StrongTestPassword!2026'
TEST_ADMIN_HASH = hash_password(TEST_ADMIN_PASSWORD, n=1024, r=8, p=1)


@pytest.fixture()
def isolated_db_url(tmp_path: Path) -> str:
    db_file = tmp_path / 'test_academy.sqlite3'
    return f'sqlite+aiosqlite:///{db_file.as_posix()}'


@pytest.fixture()
def client(isolated_db_url: str) -> Iterator[TestClient]:
    rate_limiter.reset()
    app = create_app(database_url=isolated_db_url, run_migrations_on_startup=True)
    with TestClient(app) as test_client:
        yield test_client
    rate_limiter.reset()
