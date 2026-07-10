from sqlalchemy.orm import Session

from app.models.targeting_rule import TargetingRule


class TargetingRuleRepository:

    @staticmethod
    def create(
        db: Session,
        rule: TargetingRule,
    ):
        db.add(rule)
        db.commit()
        db.refresh(rule)
        return rule

    @staticmethod
    def get_by_flag(
        db: Session,
        flag_id: int,
    ):
        return (
            db.query(TargetingRule)
            .filter(TargetingRule.flag_id == flag_id)
            .order_by(TargetingRule.priority.asc())
            .all()
        )

    @staticmethod
    def get_user_rules(
        db: Session,
        flag_id: int,
    ):
        return (
            db.query(TargetingRule)
            .filter(
                TargetingRule.flag_id == flag_id,
                TargetingRule.rule_type == "user",
                TargetingRule.enabled == True,
            )
            .all()
        )

    @staticmethod
    def get_rollout_rules(
        db: Session,
        flag_id: int,
    ):
        return (
            db.query(TargetingRule)
            .filter(
                TargetingRule.flag_id == flag_id,
                TargetingRule.rule_type == "rollout",
            )
            .all()
        )

    @staticmethod
    def get_by_id(
        db: Session,
        rule_id: int,
    ):
        return (
            db.query(TargetingRule)
            .filter(TargetingRule.id == rule_id)
            .first()
        )

    @staticmethod
    def delete(
        db: Session,
        rule: TargetingRule,
    ):
        db.delete(rule)
        db.commit()

    @staticmethod
    def create_rollout_rule(
        db: Session,
        rule: TargetingRule,
    ):
        db.add(rule)
        db.commit()
        db.refresh(rule)
        return rule

    @staticmethod
    def update(
        db: Session,
        rule: TargetingRule,
    ):
        db.commit()
        db.refresh(rule)
        return rule