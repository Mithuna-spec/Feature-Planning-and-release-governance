from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.repositories.feature_flag_repository import FeatureFlagRepository
from app.schemas.feature_flag import FeatureFlagCreate, FeatureFlagUpdate
from app.repositories.environment_repository import EnvironmentRepository
from app.database.redis import invalidate_flag_cache

class FeatureFlagService:

    @staticmethod
    def create_flag(
        db: Session,
        flag: FeatureFlagCreate,
    ):
        environment = EnvironmentRepository.get_by_id(
            db,
            flag.environment_id,
        )

        if not environment:
            raise HTTPException(
                status_code=404,
                detail="Environment not found."
            )

        existing = FeatureFlagRepository.get_by_key(
            db,
            flag.key,
        )

        if existing:
            raise HTTPException(
                status_code=400,
                detail="Feature flag already exists."
            )

        return FeatureFlagRepository.create(
            db,
            flag,
        )
    @staticmethod
    def get_all_flags(db: Session):
        return FeatureFlagRepository.get_all(db)

    @staticmethod
    def get_flag_by_key(db: Session, key: str):
        flag = FeatureFlagRepository.get_by_key(db, key)

        if not flag:
            raise HTTPException(
                status_code=404,
                detail="Feature flag not found."
            )

        return flag

    @staticmethod
    def update_flag(
        db: Session,
        key: str,
        flag: FeatureFlagUpdate,
    ):
        db_flag = FeatureFlagRepository.get_by_key(
            db,
            key,
        )

        if not db_flag:
            raise HTTPException(
                status_code=404,
                detail="Feature flag not found."
            )

        updated_flag = FeatureFlagRepository.update(
            db,
            db_flag,
            flag,
        )

        invalidate_flag_cache(
            updated_flag.key,
            updated_flag.environment_id,
        )

        return updated_flag
    @staticmethod
    def get_flags_by_environment(
        db: Session,
        environment_id: int,
    ):
        return FeatureFlagRepository.get_all_by_environment(
            db,
            environment_id,
        )
    
    