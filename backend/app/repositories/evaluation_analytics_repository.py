from sqlalchemy.orm import Session

from app.models.evaluation_analytics import EvaluationAnalytics


class EvaluationAnalyticsRepository:

    @staticmethod
    def create(
        db: Session,
        *,
        flag_id: int,
        hour_bucket,
        count: int,
    ):
        existing = (
            db.query(EvaluationAnalytics)
            .filter(
                EvaluationAnalytics.flag_id == flag_id,
                EvaluationAnalytics.hour_bucket == hour_bucket,
            )
            .first()
        )

        if existing:
            existing.count += count
            db.commit()
            db.refresh(existing)
            return existing
        else:
            analytics = EvaluationAnalytics(
                flag_id=flag_id,
                hour_bucket=hour_bucket,
                count=count,
            )

            db.add(analytics)
            db.commit()
            db.refresh(analytics)

            return analytics

    @staticmethod
    def get_by_flag(
        db: Session,
        flag_id: int,
    ):
        return (
            db.query(EvaluationAnalytics)
            .filter(
                EvaluationAnalytics.flag_id == flag_id
            )
            .order_by(
                EvaluationAnalytics.hour_bucket.asc()
            )
            .all()
        )