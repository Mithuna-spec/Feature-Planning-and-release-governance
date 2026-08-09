from datetime import datetime

from sqlalchemy.orm import Session

from app.database.redis import redis_client
from app.repositories.evaluation_analytics_repository import (
    EvaluationAnalyticsRepository,
)


class EvaluationAnalyticsFlushService:

    @staticmethod
    def flush(db: Session):
        """
        Move analytics counters from Redis into PostgreSQL.
        """

        pattern = "flag:analytics:*"

        keys = list(redis_client.scan_iter(match=pattern))
        print("Redis Keys:", keys)

        flushed = 0

        for key in keys:

            # Example key:
            # flag:analytics:2:2026-07-31-15

            parts = key.split(":")

            flag_id = int(parts[2])

            hour_bucket = datetime.strptime(
                parts[3],
                "%Y-%m-%d-%H",
            )

            count = int(redis_client.get(key))

            EvaluationAnalyticsRepository.create(
                db=db,
                flag_id=flag_id,
                hour_bucket=hour_bucket,
                count=count,
            )

            redis_client.delete(key)

            flushed += 1

        return {
            "message": "Analytics flushed successfully.",
            "records_flushed": flushed,
        }