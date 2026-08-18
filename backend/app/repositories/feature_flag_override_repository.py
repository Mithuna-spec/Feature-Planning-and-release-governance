from sqlalchemy.orm import Session

from app.models.feature_flag_override import FeatureFlagOverride


class FeatureFlagOverrideRepository:

    @staticmethod
    def get_override(
        db: Session,
        feature_flag_id: int,
        environment_id: int,
    ):
        return (
            db.query(FeatureFlagOverride)
            .filter(
                FeatureFlagOverride.feature_flag_id == feature_flag_id,
                FeatureFlagOverride.environment_id == environment_id,
            )
            .first()
        )
    