from sqlalchemy.orm import Session

from app.models.targeting_rule import TargetingRule


class TargetingRuleRepository:

    @staticmethod
    def create(db: Session, rule: TargetingRule):
        db.add(rule)
        db.commit()
        db.refresh(rule)
        return rule

    @staticmethod
    def update(db: Session, rule: TargetingRule):
        db.commit()
        db.refresh(rule)
        return rule


    @staticmethod
    def delete(db: Session, rule: TargetingRule):
        db.delete(rule)
        db.commit()

    @staticmethod
    def get_by_id(db: Session, rule_id: int):
        return (
            db.query(TargetingRule)
            .filter(TargetingRule.id == rule_id)
            .first()
        )

    @staticmethod
    def get_by_flag(db: Session, flag_id: int):
        return (
            db.query(TargetingRule)
            .filter(TargetingRule.flag_id == flag_id)
            .order_by(TargetingRule.priority.asc())
            .all()
        )

    # -----------------------------
    # USER TARGETING
    # -----------------------------

    @staticmethod
    def get_user_rules(db: Session, flag_id: int):
        return (
            db.query(TargetingRule)
            .filter(
                TargetingRule.flag_id == flag_id,
                TargetingRule.rule_type == "user",
                TargetingRule.enabled.is_(True),
            )
            .order_by(TargetingRule.priority.asc())
            .all()
        )

    @staticmethod
    def get_user_rule(db: Session, flag_id: int, user_id: str):
        return (
            db.query(TargetingRule)
            .filter(
                TargetingRule.flag_id == flag_id,
                TargetingRule.rule_type == "user",
                TargetingRule.target_value == str(user_id),
            )
            .first()
        )

    @staticmethod
    def delete_user_rule(db: Session, flag_id: int, user_id: str):
        rule = (
            db.query(TargetingRule)
            .filter(
                TargetingRule.flag_id == flag_id,
                TargetingRule.rule_type == "user",
                TargetingRule.target_value == str(user_id),
            )
            .first()
        )

        if rule:
            db.delete(rule)
            db.commit()

        return rule

    # -----------------------------
    # GROUP TARGETING
    # -----------------------------

    @staticmethod
    def get_group_rules(db: Session, flag_id: int):
        return (
            db.query(TargetingRule)
            .filter(
                TargetingRule.flag_id == flag_id,
                TargetingRule.rule_type == "group",
                TargetingRule.enabled.is_(True),
            )
            .order_by(TargetingRule.priority.asc())
            .all()
        )

    @staticmethod
    def get_group_rule(db: Session, flag_id: int, group_name: str):
        return (
            db.query(TargetingRule)
            .filter(
                TargetingRule.flag_id == flag_id,
                TargetingRule.rule_type == "group",
                TargetingRule.target_value == group_name,
            )
            .first()
        )

    @staticmethod
    def delete_group_rule(db: Session, flag_id: int, group_name: str):
        rule = (
            db.query(TargetingRule)
            .filter(
                TargetingRule.flag_id == flag_id,
                TargetingRule.rule_type == "group",
                TargetingRule.target_value == group_name,
            )
            .first()
        )

        if rule:
            db.delete(rule)
            db.commit()

        return rule

    # -----------------------------
    # ROLLOUT
    # -----------------------------

    @staticmethod
    def get_rollout_rules(db: Session, flag_id: int):
        return (
            db.query(TargetingRule)
            .filter(
                TargetingRule.flag_id == flag_id,
                TargetingRule.rule_type == "rollout",
                TargetingRule.enabled.is_(True),
            )
            .order_by(TargetingRule.priority.asc())
            .all()
        )

    @staticmethod
    def create_rollout_rule(db: Session, rule: TargetingRule):
        db.add(rule)
        db.commit()
        db.refresh(rule)
        return rule