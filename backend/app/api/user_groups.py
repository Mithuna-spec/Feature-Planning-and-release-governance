from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from typing import List

from app.database.database import get_db
from app.schemas.user_group import (
    UserGroupCreate,
    UserGroupUpdate,
    UserGroupResponse,
    GroupMemberCreate,
    GroupMemberResponse,
)
from app.services.user_group_service import UserGroupService

router = APIRouter(
    prefix="/user-groups",
    tags=["User Groups"],
)

# --------------------------------------------------
# GROUP CRUD
# --------------------------------------------------

@router.post(
    "/",
    response_model=UserGroupResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_group(
    group: UserGroupCreate,
    db: Session = Depends(get_db),
):
    return UserGroupService(db).create_group(group)


@router.get(
    "/",
    response_model=List[UserGroupResponse],
)
def get_all_groups(
    db: Session = Depends(get_db),
):
    return UserGroupService(db).get_all_groups()


@router.get(
    "/{group_id}",
    response_model=UserGroupResponse,
)
def get_group(
    group_id: int,
    db: Session = Depends(get_db),
):
    return UserGroupService(db).get_group(group_id)


@router.put(
    "/{group_id}",
    response_model=UserGroupResponse,
)
def update_group(
    group_id: int,
    group: UserGroupUpdate,
    db: Session = Depends(get_db),
):
    return UserGroupService(db).update_group(
        group_id,
        group,
    )


@router.delete(
    "/{group_id}",
)
def delete_group(
    group_id: int,
    db: Session = Depends(get_db),
):
    return UserGroupService(db).delete_group(group_id)


# --------------------------------------------------
# MEMBERSHIP CRUD
# --------------------------------------------------

@router.post(
    "/{group_id}/members",
    response_model=GroupMemberResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_user_to_group(
    group_id: int,
    member: GroupMemberCreate,
    db: Session = Depends(get_db),
):
    return UserGroupService(db).add_user_to_group(
        group_id,
        member.user_id,
    )


@router.get(
    "/{group_id}/members",
    response_model=List[GroupMemberResponse],
)
def get_group_members(
    group_id: int,
    db: Session = Depends(get_db),
):
    return UserGroupService(db).get_group_members(
        group_id,
    )


@router.delete(
    "/{group_id}/members/{user_id}",
)
def remove_user_from_group(
    group_id: int,
    user_id: str,
    db: Session = Depends(get_db),
):
    return UserGroupService(db).remove_user_from_group(
        group_id,
        user_id,
    )


@router.get(
    "/users/{user_id}/groups",
    response_model=List[str],
)
def get_user_groups(
    user_id: str,
    db: Session = Depends(get_db),
):
    return UserGroupService(db).get_user_groups(
        user_id,
    )