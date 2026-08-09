from threading import Lock
from typing import Any


class LocalFlagCache:
    """
    Thread-safe local cache.
    Stores both the cached value and the information required
    to refresh that value later.
    """

    def __init__(self):
        self._cache = {}
        self._lock = Lock()

    def get(self, key: str):
        with self._lock:
            item = self._cache.get(key)
            if item:
                return item["value"]
            return None

    def set(
        self,
        key: str,
        value: Any,
        metadata: dict,
    ):
        with self._lock:
            self._cache[key] = {
                "value": value,
                "metadata": metadata,
            }

    def remove(self, key: str):
        with self._lock:
            self._cache.pop(key, None)

    def clear(self):
        with self._lock:
            self._cache.clear()

    def get_all(self):
        with self._lock:
            return dict(self._cache)