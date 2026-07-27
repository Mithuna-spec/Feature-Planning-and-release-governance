from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.feature_flag import FeatureFlag
from app.models.targeting_rule import TargetingRule
from app.models.user_group_membership import UserGroupMembership
from app.schemas.evaluation import (
    EvaluationRequest,
    EvaluationResponse,
)
from app.services.rollout_service import RolloutService
from app.models.user_group import UserGroup
from app.models.feature_flag_override import FeatureFlagOverride
import json
from app.database.redis import (
    redis_client,
    get_evaluation_cache_key,
)


class EvaluationService:

    @staticmethod
    def evaluate_flag(
        db: Session,
        request: EvaluationRequest,
    ) -> EvaluationResponse:

        # -----------------------------------------
        # Find Feature Flag
        # -----------------------------------------

        from app.repositories.feature_flag_repository import (
            FeatureFlagRepository,
        )

        flag = FeatureFlagRepository.get_by_key_and_environment(
            db,
            request.flag_key,
            request.environment_id,
        )

        # -----------------------------------------
        # REDIS CACHE
        # -----------------------------------------

        cache_key = get_evaluation_cache_key(
            flag.key if flag else request.flag_key,
            request.environment_id,
            request.user_id or "anonymous",
        )

        cached_result = redis_client.get(cache_key)

        if cached_result:
            print("⚡ Cache Hit")
            return EvaluationResponse(
                **json.loads(cached_result)
            )

        print("🟢 Cache Miss")

        if not flag:
            raise HTTPException(
                status_code=404,
                detail="Feature flag not found."
            )

        # -----------------------------------------
        # Flag Disabled
        # -----------------------------------------

        if not flag.enabled:

            response = EvaluationResponse(
                flag_key=flag.key,
                value=False,
                reason="flag_disabled",
                matched_rule="flag_disabled",
            )

            redis_client.setex(
                cache_key,
                300,
                json.dumps(response.model_dump())
            )

            return response

        # -----------------------------------------
        # USER WHITELIST
        # -----------------------------------------

        whitelist = (
            db.query(TargetingRule)
            .filter(
                TargetingRule.flag_id == flag.id,
                TargetingRule.rule_type == "user",
                TargetingRule.enabled.is_(True),
            )
            .all()
        )

        for rule in whitelist:

            if (
                request.user_id is not None
                and str(request.user_id) == rule.target_value
            ):

                response = EvaluationResponse(
                    flag_key=flag.key,
                    value=True,
                    reason="user_whitelisted",
                    matched_rule=f"user:{rule.target_value}",
                )

                redis_client.setex(
                    cache_key,
                    300,
                    json.dumps(response.model_dump())
                )

                return response

        # -----------------------------------------
        # GROUP TARGETING
        # -----------------------------------------

        group_rules = (
            db.query(TargetingRule)
            .filter(
                TargetingRule.flag_id == flag.id,
                TargetingRule.rule_type == "group",
                TargetingRule.enabled.is_(True),
            )
            .all()
        )

        if request.user_id:

            user_groups = (
                db.query(UserGroupMembership)
                .join(UserGroup)
                .filter(
                    UserGroupMembership.user_id == str(request.user_id)
                )
                .all()
            )

            group_names = {
                membership.group.name
                for membership in user_groups
            }

            for rule in group_rules:

                if rule.target_value in group_names:

                    response = EvaluationResponse(
                        flag_key=flag.key,
                        value=True,
                        reason="group_targeted",
                        matched_rule=f"group:{rule.target_value}",
                    )

                    redis_client.setex(
                        cache_key,
                        300,
                        json.dumps(response.model_dump())
                    )

                    return response

        # -----------------------------------------
        # PERCENTAGE ROLLOUT
        # -----------------------------------------
        enabled = RolloutService.is_user_in_rollout(
            user_id=request.user_id or "anonymous",
            flag_key=flag.key,
            rollout_percentage=flag.rollout_percentage,
        )

        if enabled:

            response = EvaluationResponse(
                flag_key=flag.key,
                value=True,
                reason="percentage_rollout",
                matched_rule=f"rollout:{flag.rollout_percentage}%",
            )

            redis_client.setex(
                cache_key,
                300,
                json.dumps(response.model_dump())
            )

            return response

        # -----------------------------------------
        # ENVIRONMENT OVERRIDE
        # -----------------------------------------

        from app.repositories.feature_flag_override_repository import (
            FeatureFlagOverrideRepository,
        )

        override = FeatureFlagOverrideRepository.get_override(
            db,
            flag.id,
            request.environment_id,
        )

        if override:

            response = EvaluationResponse(
                flag_key=flag.key,
                value=override.override_value,
                reason="environment_override",
                matched_rule=f"environment:{request.environment_id}",
            )

            redis_client.setex(
                cache_key,
                300,
                json.dumps(response.model_dump())
            )

            return response

        # -----------------------------------------
        # DEFAULT
        # -----------------------------------------

        response = EvaluationResponse(
            flag_key=flag.key,
            value=False,
            reason="default",
            matched_rule="default",
        )

        redis_client.setex(
            cache_key,
            300,
            json.dumps(response.model_dump())
        )

        return response
        