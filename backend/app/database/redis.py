from redis import Redis

redis_client = Redis(
    host="localhost",
    port=6379,
    db=0,
    decode_responses=True,
)

def get_evaluation_cache_key(
    flag_key: str,
    environment_id: int,
    user_id: str,
) -> str:
    return f"evaluation:{flag_key}:{environment_id}:{user_id}"



def invalidate_flag_cache(
    flag_key: str,
    environment_id: int,
):
    """
    Delete all cached evaluations for a feature flag
    within a specific environment.
    """

    pattern = f"evaluation:{flag_key}:{environment_id}:*"

    for key in redis_client.scan_iter(match=pattern):
        redis_client.delete(key)
        print(f"🗑 Cache Cleared: {key}")