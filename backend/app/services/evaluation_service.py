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
from app.services.evaluation_analytics_service import (
    EvaluationAnalyticsService,
)


class EvaluationService:

    @staticmethod
    def evaluate_flag(
        db: Session,
        request: EvaluationRequest,
        fastapi_request=None,
    ) -> EvaluationResponse:
        import time
        start_time = time.perf_counter()

        # Parse SDK client ID
        sdk_id = None
        if fastapi_request:
            sdk_id = fastapi_request.headers.get("X-SDK-ID") or fastapi_request.headers.get("X-Client-ID")
            if not sdk_id and fastapi_request.client:
                sdk_id = f"sdk-anonymous-{fastapi_request.client.host}"
        if not sdk_id:
            sdk_id = "sdk-anonymous-unknown"

        # Find Feature Flag
        from app.repositories.feature_flag_repository import FeatureFlagRepository
        flag = FeatureFlagRepository.get_by_key(db, request.flag_key)

        cache_key = get_evaluation_cache_key(
            flag.key if flag else request.flag_key,
            request.environment_id,
            request.user_id or "anonymous",
        )

        cached_result = redis_client.get(cache_key)

        if cached_result:
            print("⚡ Cache Hit")
            redis_client.incr("analytics:cache_hits")
            response = EvaluationResponse(**json.loads(cached_result))
        else:
            print("🟢 Cache Miss")
            redis_client.incr("analytics:cache_misses")
            response = EvaluationService._evaluate_flag_internal(db, request, flag, cache_key)

        # Record latency
        latency_ms = (time.perf_counter() - start_time) * 1000
        redis_client.lpush("analytics:latencies", str(latency_ms))
        redis_client.ltrim("analytics:latencies", 0, 999)

        # Register active SDK in Redis
        redis_client.setex(f"analytics:sdk:{sdk_id}", 300, "1")

        # Log evaluation in PostgreSQL AuditLog table
        if flag and hasattr(db, "add"):
            from app.repositories.audit_log_repository import AuditLogRepository
            AuditLogRepository.create(
                db,
                flag_id=flag.id,
                actor=request.user_id or "anonymous",
                action="EVALUATE",
                old_value=None,
                new_value=str(response.value),
                environment_id=request.environment_id
            )

        return response

    @staticmethod
    def _evaluate_flag_internal(
        db: Session,
        request: EvaluationRequest,
        flag,
        cache_key: str,
    ) -> EvaluationResponse:


        if not flag:
            raise HTTPException(
                status_code=404,
                detail="Feature flag not found."
            )
        EvaluationAnalyticsService.increment(flag.id)

        # -----------------------------------------
        # ENVIRONMENT OVERRIDE (Checked first)
        # -----------------------------------------

        from app.repositories.feature_flag_override_repository import (
            FeatureFlagOverrideRepository,
        )

        override = FeatureFlagOverrideRepository.get_override(
            db,
            flag.id,
            request.environment_id,
        )

        if override and override.enabled:
            response = EvaluationResponse(
                flag_key=flag.key,
                value=override.override_value,
                reason="environment_override",
                matched_rule=f"environment:{request.environment_id}",
            )

            redis_client.set(
                cache_key,
                json.dumps(response.model_dump()),
                ex=300
            )

            return response

        # -----------------------------------------
        # Check if environment matches flag's primary environment
        # -----------------------------------------
        if request.environment_id == flag.environment_id:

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

                redis_client.set(
                    cache_key,
                    json.dumps(response.model_dump()),
                    ex=300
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

                    redis_client.set(
                        cache_key,
                        json.dumps(response.model_dump()),
                        ex=300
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

            group_names = set()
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

            if request.group:
                group_names.add(request.group)

            for rule in group_rules:

                if rule.target_value in group_names:

                    response = EvaluationResponse(
                        flag_key=flag.key,
                        value=True,
                        reason="group_targeted",
                        matched_rule=f"group:{rule.target_value}",
                    )

                    redis_client.set(
                        cache_key,
                        json.dumps(response.model_dump()),
                        ex=300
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

                redis_client.set(
                    cache_key,
                    json.dumps(response.model_dump()),
                    ex=300
                )

                return response

        # -----------------------------------------
        # DEFAULT / FALLBACK
        # -----------------------------------------

        response = EvaluationResponse(
            flag_key=flag.key,
            value=flag.default_value,
            reason="default",
            matched_rule="default",
        )

        redis_client.set(
            cache_key,
            json.dumps(response.model_dump()),
            ex=300
        )

        return response
        