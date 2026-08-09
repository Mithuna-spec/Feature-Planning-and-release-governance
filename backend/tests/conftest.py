import os
import sys

BASE_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..")
)

if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)


import pytest
from app.database.redis import redis_client

# Import all models to register them with SQLAlchemy declarative base
from app.models.user import User
from app.models.environment import Environment
from app.models.feature_flag import FeatureFlag
from app.models.targeting_rule import TargetingRule
from app.models.user_group import UserGroup
from app.models.user_group_membership import UserGroupMembership
from app.models.feature_flag_override import FeatureFlagOverride
from app.models.audit_log import AuditLog
from app.models.evaluation_analytics import EvaluationAnalytics
from app.models.cleanup_candidate import CleanupCandidate
from app.models.flag_version import FlagVersion

@pytest.fixture(autouse=True)
def flush_redis():
    try:
        redis_client.flushdb()
    except Exception:
        pass
    yield
    try:
        redis_client.flushdb()
    except Exception:
        pass