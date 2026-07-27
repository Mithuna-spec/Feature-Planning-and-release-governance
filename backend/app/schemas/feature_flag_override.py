from pydantic import BaseModel
from datetime import datetime


class FeatureFlagOverrideCreate(BaseModel):
    feature_flag_id: int
    environment_id: int
    enabled: bool
    override_value: bool


class FeatureFlagOverrideUpdate(BaseModel):
    enabled: bool
    override_value: bool


class FeatureFlagOverrideResponse(BaseModel):
    id: int
    feature_flag_id: int
    environment_id: int
    enabled: bool
    override_value: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True