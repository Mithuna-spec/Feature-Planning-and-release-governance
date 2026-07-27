from typing import Optional

from pydantic import BaseModel, ConfigDict


class UserGroupCreate(BaseModel):
    name: str
    description: Optional[str] = None


class UserGroupUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None


class UserGroupResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class GroupMemberCreate(BaseModel):
    user_id: str


class GroupMemberResponse(BaseModel):
    id: int
    group_id: int
    user_id: str

    model_config = ConfigDict(from_attributes=True)