from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class FeatureFlagBase(BaseModel):
    key: str = Field(..., min_length=1)
    name: str = Field(..., min_length=1)
    description: Optional[str] = None
    type: str = "boolean"
    default_value: bool = False
    enabled: bool = False
    rollout_percentage: int = Field(
        default=0,
        ge=0,
        le=100,
    )
    owner_team: Optional[str] = None
    environment_id: int = Field(..., gt=0)


class FeatureFlagCreate(FeatureFlagBase):
    pass


class FeatureFlagUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    type: Optional[str] = None
    default_value: Optional[bool] = None
    enabled: Optional[bool] = None
    owner_team: Optional[str] = None
    environment_id: Optional[int] = None
    rollout_percentage: Optional[int] = Field(
    default=None,
    ge=0,
    le=100,
    )


class FeatureFlagResponse(FeatureFlagBase):
    id: int
    created_at: datetime
    updated_at: datetime
    rollout_percentage: int = 0

    class Config:
        from_attributes = True