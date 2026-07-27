from typing import List

from pydantic import BaseModel, ConfigDict


class TargetGroupSummary(BaseModel):
    group_name: str
    members: List[str]

    model_config = ConfigDict(from_attributes=True)


class TargetingSummaryResponse(BaseModel):
    flag_id: int
    flag_key: str
    rollout_percentage: int
    whitelisted_users: List[str]
    target_groups: List[TargetGroupSummary]

    model_config = ConfigDict(from_attributes=True)