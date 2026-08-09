from fastapi import HTTPException

from app.schemas.evaluation import (
    EvaluationRequest,
)
from app.services.evaluation_service import EvaluationService


class DummyFlag:
    def __init__(
        self,
        key,
        environment_id,
        enabled,
        default_value,
        rollout_percentage=100,
    ):
        self.id = 1
        self.key = key
        self.environment_id = environment_id
        self.enabled = enabled
        self.default_value = default_value
        self.rollout_percentage = rollout_percentage


class DummyQuery:

    def __init__(self, flag):
        self.flag = flag

    def filter(self, *args):
        return self

    def first(self):
        return self.flag

    def all(self):
        return []


class DummyDB:

    def __init__(self, flag):
        self.flag = flag

    def query(self, model):
        if model.__name__ == "FeatureFlagOverride":
            return DummyQuery(None)
        return DummyQuery(self.flag)


def test_enabled_flag_returns_default_value():

    flag = DummyFlag(
        "dark_mode",
        2,
        True,
        True,
    )

    db = DummyDB(flag)

    request = EvaluationRequest(
        flag_key="dark_mode",
        environment_id=2,
    )

    result = EvaluationService.evaluate_flag(
        db,
        request,
    )

    assert result.flag_key == "dark_mode"
    assert result.value is True


def test_disabled_flag_returns_false():

    flag = DummyFlag(
        "dark_mode",
        2,
        False,
        True,
    )

    db = DummyDB(flag)

    request = EvaluationRequest(
        flag_key="dark_mode",
        environment_id=2,
    )

    result = EvaluationService.evaluate_flag(
        db,
        request,
    )

    assert result.value is False


def test_missing_flag_returns_404():

    db = DummyDB(None)

    request = EvaluationRequest(
        flag_key="abc",
        environment_id=2,
    )

    try:

        EvaluationService.evaluate_flag(
            db,
            request,
        )

        assert False

    except HTTPException as ex:

        assert ex.status_code == 404


def test_empty_user_context():

    flag = DummyFlag(
        "dark_mode",
        2,
        True,
        True,
    )

    db = DummyDB(flag)

    request = EvaluationRequest(
        flag_key="dark_mode",
        environment_id=2,
        user=None,
    )

    result = EvaluationService.evaluate_flag(
        db,
        request,
    )

    assert result.value is True