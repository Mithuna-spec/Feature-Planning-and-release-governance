from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.feature_flag import FeatureFlag
from app.models.targeting_rule import TargetingRule
from app.repositories.targeting_rule_repository import (
    TargetingRuleRepository,
)
from app.schemas.targeting_rule import (
    TargetingRuleCreate,
    TargetingRuleUpdate,
)


class TargetingRuleService:

    @staticmethod
    def add_user_rule(
        db: Session,
        flag_id: int,
        rule: TargetingRuleCreate,
    ):
        flag = (
            db.query(FeatureFlag)
            .filter(FeatureFlag.id == flag_id)
            .first()
        )

        if not flag:
            raise HTTPException(
                status_code=404,
                detail="Feature flag not found."
            )

        existing_rules = (
            TargetingRuleRepository.get_user_rules(
                db,
                flag_id,
            )
        )

        for existing in existing_rules:
            if existing.target_value == rule.target_value:
                raise HTTPException(
                    status_code=400,
                    detail="User already exists in targeting rules."
                )

        db_rule = TargetingRule(
            flag_id=flag_id,
            rule_type="user",
            target_value=rule.target_value,
            priority=rule.priority,
            rollout_percentage=100,
            enabled=rule.enabled,
        )

        return TargetingRuleRepository.create(
            db,
            db_rule,
        )

    @staticmethod
    def get_user_rules(
        db: Session,
        flag_id: int,
    ):
        return TargetingRuleRepository.get_user_rules(
            db,
            flag_id,
        )

    @staticmethod
    def delete_rule(
        db: Session,
        rule_id: int,
    ):
        rule = TargetingRuleRepository.get_by_id(
            db,
            rule_id,
        )

        if not rule:
            raise HTTPException(
                status_code=404,
                detail="Targeting rule not found."
            )

        TargetingRuleRepository.delete(
            db,
            rule,
        )

        return {
            "message": "Targeting rule deleted successfully."
        }
    
    @staticmethod
    def add_rollout_rule(db, flag_id, rule):
        flag = (
            db.query(FeatureFlag)
            .filter(FeatureFlag.id == flag_id)
            .first()
        )

        if not flag:
            raise HTTPException(
                status_code=404,
                detail="Feature Flag not found",
            )

        rollout_rule = TargetingRule(
            flag_id=flag_id,
            rule_type="rollout",
            target_value="ALL",
            priority=1,
            rollout_percentage=rule.rollout_percentage,
            enabled=rule.enabled,
        )

        return TargetingRuleRepository.create_rollout_rule(
            db,
            rollout_rule,
        )
    
    @staticmethod
    def get_rollout_rules(db, flag_id):
        return TargetingRuleRepository.get_rollout_rules(
            db,
            flag_id,
        )
    
    @staticmethod
    def update_rule(
        db: Session,
        rule_id: int,
        rule_data: TargetingRuleUpdate,
    ):
        rule = TargetingRuleRepository.get_by_id(
            db,
            rule_id,
        )

        if not rule:
            raise HTTPException(
                status_code=404,
                detail="Targeting rule not found.",
            )

        if rule_data.target_value is not None:
            rule.target_value = rule_data.target_value

        if rule_data.priority is not None:
            rule.priority = rule_data.priority

        if rule_data.rollout_percentage is not None:
            rule.rollout_percentage = (
                rule_data.rollout_percentage
            )

        if rule_data.enabled is not None:
            rule.enabled = rule_data.enabled

        return TargetingRuleRepository.update(
            db,
            rule,
        )
    