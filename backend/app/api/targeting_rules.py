from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.schemas.targeting_rule import (
    TargetingRuleCreate,
    TargetingRuleUpdate,
    TargetingRuleResponse,
    RolloutRuleCreate,
    BulkUserCreate,          # NEW
)
from app.services.targeting_rule_service import (
    TargetingRuleService,
)
from app.schemas.targeting_summary import TargetingSummaryResponse
from app.utils.security import get_current_user
from app.models.user import User

router = APIRouter(
    prefix="/targeting-rules",
    tags=["Targeting Rules"],
)

# ==========================================================
# USER TARGETING
# ==========================================================

@router.post(
    "/flags/{flag_id}/users",
    response_model=TargetingRuleResponse,
)
def add_user_rule(
    flag_id: int,
    rule: TargetingRuleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    actor = current_user.name if current_user.name else current_user.email
    return TargetingRuleService.add_user_rule(
        db,
        flag_id,
        rule,
        actor=actor,
    )


@router.get(
    "/flags/{flag_id}/users",
    response_model=list[TargetingRuleResponse],
)
def get_user_rules(
    flag_id: int,
    db: Session = Depends(get_db),
):
    return TargetingRuleService.get_user_rules(
        db,
        flag_id,
    )


# -------------------- Bulk Users --------------------

@router.post(
    "/flags/{flag_id}/users/bulk",
)
def bulk_add_users(
    flag_id: int,
    users: BulkUserCreate,
    db: Session = Depends(get_db),
):
    return TargetingRuleService.bulk_add_users(
        db,
        flag_id,
        users.user_ids,
    )


# -------------------- Delete User --------------------

@router.delete(
    "/flags/{flag_id}/users/{user_id}",
)
def delete_user(
    flag_id: int,
    user_id: str,
    db: Session = Depends(get_db),
):
    return TargetingRuleService.delete_user(
        db,
        flag_id,
        user_id,
    )


# ==========================================================
# GROUP TARGETING
# ==========================================================

@router.post(
    "/flags/{flag_id}/groups",
    response_model=TargetingRuleResponse,
)
def add_group_rule(
    flag_id: int,
    rule: TargetingRuleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    actor = current_user.name if current_user.name else current_user.email
    return TargetingRuleService.add_group_rule(
        db,
        flag_id,
        rule,
        actor=actor,
    )


@router.get(
    "/flags/{flag_id}/groups",
    response_model=list[TargetingRuleResponse],
)
def get_group_rules(
    flag_id: int,
    db: Session = Depends(get_db),
):
    return TargetingRuleService.get_group_rules(
        db,
        flag_id,
    )


@router.delete(
    "/flags/{flag_id}/groups/{group_name}",
)
def delete_group(
    flag_id: int,
    group_name: str,
    db: Session = Depends(get_db),
):
    return TargetingRuleService.delete_group(
        db,
        flag_id,
        group_name,
    )


# ==========================================================
# ROLLOUT
# ==========================================================

@router.post(
    "/flags/{flag_id}/rollout",
    response_model=TargetingRuleResponse,
)
def add_rollout_rule(
    flag_id: int,
    rule: RolloutRuleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    actor = current_user.name if current_user.name else current_user.email
    return TargetingRuleService.add_rollout_rule(
        db,
        flag_id,
        rule,
        actor=actor,
    )


@router.get(
    "/flags/{flag_id}/rollout",
    response_model=list[TargetingRuleResponse],
)
def get_rollout_rules(
    flag_id: int,
    db: Session = Depends(get_db),
):
    return TargetingRuleService.get_rollout_rules(
        db,
        flag_id,
    )


# ==========================================================
# COMMON
# ==========================================================

@router.put(
    "/{rule_id}",
    response_model=TargetingRuleResponse,
)
def update_rule(
    rule_id: int,
    rule: TargetingRuleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    actor = current_user.name if current_user.name else current_user.email
    return TargetingRuleService.update_rule(
        db,
        rule_id,
        rule,
        actor=actor,
    )


@router.delete("/{rule_id}")
def delete_rule(
    rule_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    actor = current_user.name if current_user.name else current_user.email
    return TargetingRuleService.delete_rule(
        db,
        rule_id,
        actor=actor,
    )

# Targeting summary
@router.get(
    "/flags/{flag_id}/summary",
    response_model=TargetingSummaryResponse,
)
def get_targeting_summary(
    flag_id: int,
    db: Session = Depends(get_db),
):
    service = TargetingRuleService(db)

    return service.get_targeting_summary(flag_id)