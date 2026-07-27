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
from app.models.user_group import UserGroup
from app.database.redis import invalidate_flag_cache


class TargetingRuleService:
    def __init__(self, db: Session):
        self.db = db
    # --------------------------------------------------
    # COMMON
    # --------------------------------------------------

    @staticmethod
    def _get_flag(db: Session, flag_id: int):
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

        return flag

    # --------------------------------------------------
    # USER TARGETING
    # --------------------------------------------------

    @staticmethod
    def add_user_rule(
        db: Session,
        flag_id: int,
        rule: TargetingRuleCreate,
    ):
        flag = TargetingRuleService._get_flag(db, flag_id)

        existing = TargetingRuleRepository.get_user_rule(
            db,
            flag_id,
            rule.target_value,
        )

        if existing:
            raise HTTPException(
                status_code=400,
                detail="User already exists in whitelist."
            )

        db_rule = TargetingRule(
            flag_id=flag_id,
            rule_type="user",
            target_value=rule.target_value,
            priority=rule.priority,
            rollout_percentage=100,
            enabled=rule.enabled,
        )

        created_rule = TargetingRuleRepository.create(
            db,
            db_rule,
        )

        invalidate_flag_cache(
            flag.key,
            flag.environment_id,
        )

        return created_rule

    @staticmethod
    def bulk_add_users(
        db: Session,
        flag_id: int,
        user_ids: list[str],
    ):
        flag = TargetingRuleService._get_flag(db, flag_id)

        added = 0
        skipped = 0

        for user_id in user_ids:

            existing = TargetingRuleRepository.get_user_rule(
                db,
                flag_id,
                user_id,
            )

            if existing:
                skipped += 1
                continue

            db_rule = TargetingRule(
                flag_id=flag_id,
                rule_type="user",
                target_value=str(user_id),
                priority=1,
                rollout_percentage=100,
                enabled=True,
            )

            TargetingRuleRepository.create(
                db,
                db_rule,
            )

            added += 1

        invalidate_flag_cache(
            flag.key,
            flag.environment_id,
        )

        return {
            "added": added,
            "skipped": skipped,
        }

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
    def delete_user(
        db: Session,
        flag_id: int,
        user_id: str,
    ):
        rule = TargetingRuleRepository.delete_user_rule(
            db,
            flag_id,
            user_id,
        )

        if not rule:
            raise HTTPException(
                status_code=404,
                detail="User not found."
            )

        flag = TargetingRuleService._get_flag(db, flag_id)

        invalidate_flag_cache(
            flag.key,
            flag.environment_id,
        )

        return {
            "message": "User removed successfully."
        }

    # --------------------------------------------------
    # GROUP TARGETING
    # --------------------------------------------------

    @staticmethod
    def add_group_rule(
        db: Session,
        flag_id: int,
        rule: TargetingRuleCreate,
    ):
        flag = TargetingRuleService._get_flag(db, flag_id)

        existing = TargetingRuleRepository.get_group_rule(
            db,
            flag_id,
            rule.target_value,
        )

        if existing:
            raise HTTPException(
                status_code=400,
                detail="Group already exists."
            )

        db_rule = TargetingRule(
            flag_id=flag_id,
            rule_type="group",
            target_value=rule.target_value,
            priority=2,
            rollout_percentage=100,
            enabled=rule.enabled,
        )

        created_rule = TargetingRuleRepository.create(
            db,
            db_rule,
        )

        invalidate_flag_cache(
            flag.key,
            flag.environment_id,
        )

        return created_rule

    @staticmethod
    def get_group_rules(
        db: Session,
        flag_id: int,
    ):
        return TargetingRuleRepository.get_group_rules(
            db,
            flag_id,
        )

    @staticmethod
    def delete_group(
        db: Session,
        flag_id: int,
        group_name: str,
    ):
        rule = TargetingRuleRepository.delete_group_rule(
            db,
            flag_id,
            group_name,
        )

        if not rule:
            raise HTTPException(
                status_code=404,
                detail="Group not found."
            )

        flag = TargetingRuleService._get_flag(db, flag_id)

        invalidate_flag_cache(
            flag.key,
            flag.environment_id,
        )

        return {
            "message": "Group removed successfully."
        }

    # --------------------------------------------------
    # ROLLOUT
    # --------------------------------------------------

    @staticmethod
    def add_rollout_rule(
        db: Session,
        flag_id: int,
        rule,
    ):
        flag = TargetingRuleService._get_flag(db, flag_id)

        rollout_rule = TargetingRule(
            flag_id=flag_id,
            rule_type="rollout",
            target_value="ALL",
            priority=3,
            rollout_percentage=rule.rollout_percentage,
            enabled=rule.enabled,
        )

        created_rule = TargetingRuleRepository.create_rollout_rule(
            db,
            rollout_rule,
        )

        invalidate_flag_cache(
            flag.key,
            flag.environment_id,
        )

        return created_rule

    @staticmethod
    def get_rollout_rules(
        db: Session,
        flag_id: int,
    ):
        return TargetingRuleRepository.get_rollout_rules(
            db,
            flag_id,
        )

    # --------------------------------------------------
    # COMMON DELETE
    # --------------------------------------------------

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

        flag = TargetingRuleService._get_flag(db, rule.flag_id)

        TargetingRuleRepository.delete(
            db,
            rule,
        )

        invalidate_flag_cache(
            flag.key,
            flag.environment_id,
        )

        return {
            "message": "Targeting rule deleted successfully."
        }

    # --------------------------------------------------
    # UPDATE
    # --------------------------------------------------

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
                detail="Targeting rule not found."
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

        updated_rule = TargetingRuleRepository.update(
            db,
            rule,
        )

        flag = TargetingRuleService._get_flag(
            db,
            rule.flag_id,
        )

        invalidate_flag_cache(
            flag.key,
            flag.environment_id,
        )

        return updated_rule
    #---------------------------------------
    # Targeting summary
    #------------------------------------
    
    def get_targeting_summary(self, flag_id: int):
        flag = (
            self.db.query(FeatureFlag)
            .filter(FeatureFlag.id == flag_id)
            .first()
        )

        if not flag:
            raise HTTPException(
                status_code=404,
                detail="Feature flag not found."
            )

        # -----------------------------
        # Whitelisted Users
        # -----------------------------

        user_rules = (
            self.db.query(TargetingRule)
            .filter(
                TargetingRule.flag_id == flag_id,
                TargetingRule.rule_type == "user",
                TargetingRule.enabled == True,
            )
            .all()
        )

        whitelisted_users = [
            rule.target_value
            for rule in user_rules
        ]

        # -----------------------------
        # Target Groups
        # -----------------------------

        group_rules = (
            self.db.query(TargetingRule)
            .filter(
                TargetingRule.flag_id == flag_id,
                TargetingRule.rule_type == "group",
                TargetingRule.enabled == True,
            )
            .all()
        )

        target_groups = []

        for rule in group_rules:

            group = (
                self.db.query(UserGroup)
                .filter(
                    UserGroup.name == rule.target_value
                )
                .first()
            )

            members = []

            if group:
                members = [
                    membership.user_id
                    for membership in group.memberships
                ]

            target_groups.append(
                {
                    "group_name": rule.target_value,
                    "members": members,
                }
            )

        return {
            "flag_id": flag.id,
            "flag_key": flag.key,
            "rollout_percentage": flag.rollout_percentage,
            "whitelisted_users": whitelisted_users,
            "target_groups": target_groups,
        }