from sqlalchemy.orm import Session

from app.models.feature_flag import FeatureFlag
from app.schemas.feature_flag import (
    FeatureFlagCreate,
    FeatureFlagUpdate,
)


class FeatureFlagRepository:

    @staticmethod
    def create(
        db: Session,
        flag: FeatureFlagCreate,
    ):
        db_flag = FeatureFlag(**flag.model_dump())
        db.add(db_flag)
        db.commit()
        db.refresh(db_flag)
        return db_flag

    @staticmethod
    def get_all(db: Session):
        return db.query(FeatureFlag).all()

    @staticmethod
    def get_by_key(
        db: Session,
        key: str,
    ):
        return (
            db.query(FeatureFlag)
            .filter(
                FeatureFlag.key == key
            )
            .first()
        )

    # ⭐ NEW
    @staticmethod
    def get_by_key_and_environment(
        db: Session,
        key: str,
        environment_id: int,
    ):
        return (
            db.query(FeatureFlag)
            .filter(
                FeatureFlag.key == key,
                FeatureFlag.environment_id == environment_id,
            )
            .first()
        )

    @staticmethod
    def get_all_by_environment(
        db: Session,
        environment_id: int,
    ):
        return (
            db.query(FeatureFlag)
            .filter(
                FeatureFlag.environment_id == environment_id
            )
            .all()
        )

    @staticmethod
    def update(
        db: Session,
        db_flag: FeatureFlag,
        flag: FeatureFlagUpdate,
    ):
        update_data = flag.model_dump(
            exclude_unset=True
        )

        for field, value in update_data.items():
            setattr(db_flag, field, value)

        db.commit()
        db.refresh(db_flag)

        return db_flag