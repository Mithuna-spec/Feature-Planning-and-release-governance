import time

from flagkit import FeatureFlagClient


client = FeatureFlagClient(
    base_url="http://127.0.0.1:8000",
    environment_id=2,
    refresh_interval=10,
)

while True:
    result = client.is_enabled(
        flag_key="dark_mode",
        user_id="mithuna",
        user_groups=["beta_users"],
    )

    print(result)

    time.sleep(5)