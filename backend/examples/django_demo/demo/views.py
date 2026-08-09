from django.http import JsonResponse
import os
import sys

# Add backend folder to Python path
BACKEND_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "../../..")
)

if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from flagkit import FeatureFlagClient

client = FeatureFlagClient(
    base_url="http://127.0.0.1:8000",
    environment_id=2,
    refresh_interval=30,
)


def home(request):
    enabled = client.is_enabled(
        flag_key="dark_mode",
        user_id="mithuna",
        user_groups=["beta_users"],
    )

    return JsonResponse({
        "feature": "dark_mode",
        "enabled": enabled,
        "message": "New UI Enabled" if enabled else "Old UI Displayed"
    })