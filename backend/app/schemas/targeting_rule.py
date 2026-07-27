from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class TargetingRuleCreate(BaseModel):
    rule_type: str
    target_value: Optional[str] = None
    priority: int = 1
    rollout_percentage: int = 100
    enabled: bool = True


class TargetingRuleUpdate(BaseModel):
    target_value: Optional[str] = None
    priority: Optional[int] = None
    rollout_percentage: Optional[int] = None
    enabled: Optional[bool] = None


class TargetingRuleResponse(BaseModel):
    id: int
    flag_id: int
    rule_type: str
    target_value: Optional[str]
    priority: int
    rollout_percentage: int
    enabled: bool
    created_at: datetime

    model_config = {
        "from_attributes": True,
    }


class RolloutRuleCreate(BaseModel):
    rollout_percentage: int = Field(..., ge=0, le=100)
    enabled: bool = True


# NEW
class BulkUserCreate(BaseModel):
    user_ids: list[str]