import hashlib


def is_user_in_rollout(user_id, flag_key, rollout_percentage):
    if rollout_percentage <= 0:
        return False
    if rollout_percentage >= 100:
        return True
    value = f"{user_id}:{flag_key}"
    hash_value = hashlib.sha256(value.encode()).hexdigest()
    bucket = int(hash_value, 16) % 100
    return bucket < rollout_percentage


flag_key = 'dark_mode'
for user_id in ['101', '102', '103', '104']:
    print(user_id, is_user_in_rollout(user_id, flag_key, 50))
