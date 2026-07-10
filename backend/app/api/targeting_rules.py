from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.schemas.targeting_rule import (
    TargetingRuleCreate,
    TargetingRuleUpdate,
    TargetingRuleResponse,
    RolloutRuleCreate,
)
from app.services.targeting_rule_service import (
    TargetingRuleService,
)

router = APIRouter(
    prefix="/targeting-rules",
    tags=["Targeting Rules"],
)


@router.post(
    "/flags/{flag_id}/users",
    response_model=TargetingRuleResponse,
)
def add_user_rule(
    flag_id: int,
    rule: TargetingRuleCreate,
    db: Session = Depends(get_db),
):
    return TargetingRuleService.add_user_rule(
        db,
        flag_id,
        rule,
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


# -------------------- Rollout Rules --------------------

@router.post(
    "/flags/{flag_id}/rollout",
    response_model=TargetingRuleResponse,
)
def add_rollout_rule(
    flag_id: int,
    rule: RolloutRuleCreate,
    db: Session = Depends(get_db),
):
    return TargetingRuleService.add_rollout_rule(
        db,
        flag_id,
        rule,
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


@router.put(
    "/{rule_id}",
    response_model=TargetingRuleResponse,
)
def update_rule(
    rule_id: int,
    rule: TargetingRuleUpdate,
    db: Session = Depends(get_db),
):
    return TargetingRuleService.update_rule(
        db,
        rule_id,
        rule,
    )


@router.delete("/{rule_id}")
def delete_rule(
    rule_id: int,
    db: Session = Depends(get_db),
):
    return TargetingRuleService.delete_rule(
        db,
        rule_id,
    )