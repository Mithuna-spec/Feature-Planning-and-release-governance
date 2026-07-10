from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.feature_flag import FeatureFlag
from app.schemas.evaluation import (
    EvaluationRequest,
    EvaluationResponse,
)
from app.services.rollout_service import RolloutService


class EvaluationService:

    @staticmethod
    def evaluate_flag(
        db: Session,
        request: EvaluationRequest,
    ) -> EvaluationResponse:

        flag = (
            db.query(FeatureFlag)
            .filter(
                FeatureFlag.key == request.flag_key,
                FeatureFlag.environment_id == request.environment_id,
            )
            .first()
        )

        if not flag:
            raise HTTPException(
                status_code=404,
                detail="Feature flag not found."
            )

        # Flag is globally disabled
        if not flag.enabled:
            return EvaluationResponse(
                flag_key=flag.key,
                value=False,
                reason="flag_disabled",
            )

        enabled = RolloutService.is_user_in_rollout(
            user_id=request.user_id or "anonymous",
            flag_key=flag.key,
            rollout_percentage=flag.rollout_percentage,
        )

        return EvaluationResponse(
            flag_key=flag.key,
            value=enabled,
            reason="percentage_rollout",
        )