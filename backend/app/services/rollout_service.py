import hashlib


class RolloutService:

    @staticmethod
    def is_user_in_rollout(
        user_id: str,
        flag_key: str,
        rollout_percentage: int,
    ) -> bool:

        if rollout_percentage <= 0:
            return False

        if rollout_percentage >= 100:
            return True

        value = f"{user_id}:{flag_key}"

        hash_value = hashlib.sha256(
            value.encode()
        ).hexdigest()

        bucket = int(hash_value, 16) % 100

        return bucket < rollout_percentage