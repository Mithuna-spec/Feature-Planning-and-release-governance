import threading
import time

import requests

from .cache import LocalFlagCache
from .exceptions import (
    APIConnectionError,
    FlagNotFoundError,
)
from .models import (
    EvaluationRequest,
    EvaluationResponse,
)


class FeatureFlagClient:
    """
    Python SDK for evaluating feature flags.
    """

    def __init__(
        self,
        base_url: str,
        environment_id: int,
        timeout: int = 5,
        refresh_interval: int = 30,
        client_id: str = "sdk-python-worker",
    ):
        self.base_url = base_url.rstrip("/")
        self.environment_id = environment_id
        self.timeout = timeout
        self.refresh_interval = refresh_interval
        self.client_id = client_id

        self.cache = LocalFlagCache()

        self._running = False
        self._refresh_thread = None

        self.start_auto_refresh()

    def start_auto_refresh(self):
        """
        Starts the background refresh thread.
        """
        if self._running:
            return

        self._running = True

        self._refresh_thread = threading.Thread(
            target=self._refresh_loop,
            daemon=True,
        )

        self._refresh_thread.start()

    def stop_auto_refresh(self):
        """
        Stops the background refresh thread.
        """
        self._running = False

        if self._refresh_thread:
            self._refresh_thread.join(timeout=2)

    def _refresh_loop(self):
        """
        Periodically refresh all cached flag values.
        """

        while self._running:

            time.sleep(self.refresh_interval)

            cache_entries = self.cache.get_all()

            for cache_key, item in cache_entries.items():

                metadata = item["metadata"]

                request = EvaluationRequest(
                    flag_key=metadata["flag_key"],
                    environment_id=self.environment_id,
                    user_id=metadata["user_id"],
                    group=metadata["group"],
                )

                try:
                    response = requests.post(
                        f"{self.base_url}/evaluate/",
                        json=request.model_dump(),
                        headers={"X-SDK-ID": self.client_id},
                        timeout=self.timeout,
                    )

                    if response.status_code == 200:

                        result = EvaluationResponse(
                            **response.json()
                        )

                        self.cache.set(
                            cache_key,
                            result.value,
                            metadata,
                        )
                    elif response.status_code == 404:
                        # Evict deleted flag from cache
                        self.cache.remove(cache_key)

                except Exception:
                    # Keep existing cached value if refresh fails.
                    pass

    def is_enabled(
        self,
        flag_key: str,
        user_id: str | None = None,
        user_groups: list[str] | None = None,
    ) -> bool:

        group = user_groups[0] if user_groups else None

        cache_key = (
            f"{flag_key}:"
            f"{user_id or 'anonymous'}:"
            f"{group or 'none'}"
        )

        cached = self.cache.get(cache_key)

        if cached is not None:
            return cached

        request = EvaluationRequest(
            flag_key=flag_key,
            environment_id=self.environment_id,
            user_id=user_id,
            group=group,
        )

        try:
            response = requests.post(
                f"{self.base_url}/evaluate/",
                json=request.model_dump(),
                headers={"X-SDK-ID": self.client_id},
                timeout=self.timeout,
            )

        except requests.RequestException as exc:
            raise APIConnectionError(str(exc))

        if response.status_code == 404:
            raise FlagNotFoundError(flag_key)

        response.raise_for_status()

        result = EvaluationResponse(**response.json())

        self.cache.set(
            cache_key,
            result.value,
            metadata={
                "flag_key": flag_key,
                "user_id": user_id,
                "group": group,
            },
        )

        return result.value