import os
import sys

BASE_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..")
)

if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)


import pytest
from app.database.redis import redis_client

@pytest.fixture(autouse=True)
def flush_redis():
    try:
        redis_client.flushdb()
    except Exception:
        pass
    yield
    try:
        redis_client.flushdb()
    except Exception:
        pass