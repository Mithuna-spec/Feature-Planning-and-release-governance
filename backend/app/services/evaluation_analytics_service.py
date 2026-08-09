from datetime import datetime

from app.database.redis import redis_client


class EvaluationAnalyticsService:

    @staticmethod
    def increment(flag_id: int):

        hour_bucket = datetime.utcnow().strftime("%Y-%m-%d-%H")

        key = f"flag:analytics:{flag_id}:{hour_bucket}"

        value = redis_client.incr(key)

        print(f"📊 Analytics Updated -> {key} = {value}")

        print("Redis Exists:", redis_client.exists(key))