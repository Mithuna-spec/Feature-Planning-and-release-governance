from types import SimpleNamespace

from app.repositories.targeting_rule_repository import TargetingRuleRepository
from app.schemas.targeting_rule import TargetingRuleCreate
from app.services import targeting_rule_service as targeting_rule_service_module
from app.services.targeting_rule_service import TargetingRuleService


def test_add_user_rule_invalidates_flag_cache(monkeypatch):
    invalidation_args = {}

    class DummyTargetingRule:
        def __init__(self, **kwargs):
            self.__dict__.update(kwargs)

    def fake_get_flag(db, flag_id):
        return SimpleNamespace(key="dark_mode", environment_id=2)

    def fake_get_user_rule(db, flag_id, target_value):
        return None

    def fake_create(db, db_rule):
        return {"id": 1, "target_value": db_rule.target_value}

    def fake_invalidate(flag_key, environment_id):
        invalidation_args["args"] = (flag_key, environment_id)

    monkeypatch.setattr(TargetingRuleService, "_get_flag", staticmethod(fake_get_flag))
    monkeypatch.setattr(
        targeting_rule_service_module,
        "TargetingRule",
        DummyTargetingRule,
    )
    monkeypatch.setattr(TargetingRuleRepository, "get_user_rule", staticmethod(fake_get_user_rule))
    monkeypatch.setattr(TargetingRuleRepository, "create", staticmethod(fake_create))
    monkeypatch.setattr(
        targeting_rule_service_module,
        "invalidate_flag_cache",
        fake_invalidate,
    )

    rule = TargetingRuleCreate(
        rule_type="user",
        target_value="user-1",
        priority=1,
        enabled=True,
    )
    result = TargetingRuleService.add_user_rule(None, 1, rule)

    assert result["target_value"] == "user-1"
    assert invalidation_args["args"] == ("dark_mode", 2)
