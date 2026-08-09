import time
from unittest.mock import patch, MagicMock
import pytest
import requests

from flagkit.client import FeatureFlagClient
from flagkit.exceptions import APIConnectionError, FlagNotFoundError


def test_sdk_is_enabled_cached_evaluation():
    """
    Test that the SDK caches evaluation results and returns them on subsequent calls.
    """
    client = FeatureFlagClient(
        base_url="http://mock-api.local",
        environment_id=2,
        refresh_interval=10,
    )

    # First call: cache miss, call API
    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = {
        "flag_key": "new_dashboard",
        "value": True,
        "reason": "percentage_rollout",
    }

    with patch("requests.post", return_value=mock_response) as mock_post:
        enabled = client.is_enabled("new_dashboard", user_id="user-123")
        assert enabled is True
        mock_post.assert_called_once()

    # Second call: cache hit, do not call API
    with patch("requests.post") as mock_post_cached:
        enabled = client.is_enabled("new_dashboard", user_id="user-123")
        assert enabled is True
        mock_post_cached.assert_not_called()

    client.stop_auto_refresh()


def test_sdk_is_enabled_not_found():
    """
    Test that the SDK raises FlagNotFoundError when the backend returns 404.
    """
    client = FeatureFlagClient(
        base_url="http://mock-api.local",
        environment_id=2,
        refresh_interval=10,
    )

    mock_response = MagicMock()
    mock_response.status_code = 404

    with patch("requests.post", return_value=mock_response):
        with pytest.raises(FlagNotFoundError):
            client.is_enabled("non_existent_flag")

    client.stop_auto_refresh()


def test_sdk_is_enabled_connection_error():
    """
    Test that the SDK raises APIConnectionError on network connection failure.
    """
    client = FeatureFlagClient(
        base_url="http://mock-api.local",
        environment_id=2,
        refresh_interval=10,
    )

    with patch("requests.post", side_effect=requests.RequestException("Connection refused")):
        with pytest.raises(APIConnectionError):
            client.is_enabled("new_dashboard")

    client.stop_auto_refresh()


def test_sdk_auto_refresh_eviction_on_404():
    """
    Test that the background refresh loop evicts cache entries that return 404.
    """
    # Initialize with a very short refresh interval
    client = FeatureFlagClient(
        base_url="http://mock-api.local",
        environment_id=2,
        refresh_interval=0.1,
    )

    # Seed the cache with an active flag
    client.cache.set(
        "temp_flag:user-456:none",
        True,
        metadata={"flag_key": "temp_flag", "user_id": "user-456", "group": None},
    )

    # Confirm cache is seeded
    assert client.cache.get("temp_flag:user-456:none") is True

    # Configure mock API to return 404 for the refresh request
    mock_response = MagicMock()
    mock_response.status_code = 404

    with patch("requests.post", return_value=mock_response):
        # Wait for the background loop to trigger refresh and process 404 eviction
        time.sleep(0.3)

    # Cache entry should now be evicted (None)
    assert client.cache.get("temp_flag:user-456:none") is None

    client.stop_auto_refresh()
