from fastapi import HTTPException
from sqlalchemy.orm import Session


from app.services.audit_log_service import AuditLogService
from app.repositories.feature_flag_repository import FeatureFlagRepository
from app.schemas.feature_flag import FeatureFlagCreate, FeatureFlagUpdate
from app.repositories.environment_repository import EnvironmentRepository
from app.database.redis import invalidate_flag_cache

class FeatureFlagService:

    @staticmethod
    def create_flag(
        db: Session,
        flag: FeatureFlagCreate,
        actor: str,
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

        created_flag = FeatureFlagRepository.create(
            db,
            flag,
        )

        AuditLogService.log(
            db=db,
            flag_id=created_flag.id,
            actor=actor,
            action="CREATE_FLAG",
            environment_id=created_flag.environment_id,
            old_value=None,
            new_value={
                "key": created_flag.key,
                "name": created_flag.name,
                "description": created_flag.description,
                "enabled": created_flag.enabled,
                "default_value": created_flag.default_value,
                "rollout_percentage": created_flag.rollout_percentage,
                "owner_team": created_flag.owner_team,
                "environment_id": created_flag.environment_id,
            },
        )
        return created_flag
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
        actor: str,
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

        # Store old values before updating
        old_value = {
            "key": db_flag.key,
            "name": db_flag.name,
            "description": db_flag.description,
            "enabled": db_flag.enabled,
            "default_value": db_flag.default_value,
            "rollout_percentage": db_flag.rollout_percentage,
            "owner_team": db_flag.owner_team,
            "environment_id": db_flag.environment_id,
        }

        updated_flag = FeatureFlagRepository.update(
            db,
            db_flag,
            flag,
        )

        # Store new values after updating
        new_value = {
            "key": updated_flag.key,
            "name": updated_flag.name,
            "description": updated_flag.description,
            "enabled": updated_flag.enabled,
            "default_value": updated_flag.default_value,
            "rollout_percentage": updated_flag.rollout_percentage,
            "owner_team": updated_flag.owner_team,
            "environment_id": updated_flag.environment_id,
        }

        AuditLogService.log(
            db=db,
            flag_id=updated_flag.id,
            actor=actor,
            action="UPDATE_FLAG",
            environment_id=updated_flag.environment_id,
            old_value=old_value,
            new_value=new_value,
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
    
    