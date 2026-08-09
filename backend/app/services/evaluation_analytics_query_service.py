from sqlalchemy.orm import Session

from app.repositories.evaluation_analytics_repository import (
    EvaluationAnalyticsRepository,
)


class EvaluationAnalyticsQueryService:

    @staticmethod
    def get_by_flag(
        db: Session,
        flag_id: int,
    ):
        return EvaluationAnalyticsRepository.get_by_flag(
            db,
            flag_id,
        )