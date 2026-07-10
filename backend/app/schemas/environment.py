from datetime import datetime
from pydantic import BaseModel


class EnvironmentCreate(BaseModel):
    name: str
    description: str | None = None


class EnvironmentUpdate(BaseModel):
    name: str
    description: str |None = None


class EnvironmentResponse(BaseModel):
    id: int
    name: str
    description: str | None = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True