from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.user_group import UserGroup
from app.models.user_group_membership import UserGroupMembership
from app.repositories.user_group_repository import UserGroupRepository
from app.schemas.user_group import UserGroupCreate, UserGroupUpdate


class UserGroupService:
    def __init__(self, db: Session):
        self.db = db

    # --------------------------------------------------
    # GROUPS
    # --------------------------------------------------

    def create_group(self, group_data: UserGroupCreate):
        existing_group = UserGroupRepository.get_group_by_name(
            self.db,
            group_data.name,
        )

        if existing_group:
            raise HTTPException(
                status_code=400,
                detail="Group already exists."
            )

        group = UserGroup(
            name=group_data.name,
            description=group_data.description,
        )

        return UserGroupRepository.create_group(
            self.db,
            group,
        )

    def get_all_groups(self):
        return UserGroupRepository.get_all_groups(self.db)

    def get_group(self, group_id: int):
        group = UserGroupRepository.get_group_by_id(
            self.db,
            group_id,
        )

        if not group:
            raise HTTPException(
                status_code=404,
                detail="Group not found."
            )

        return group

    def update_group(
        self,
        group_id: int,
        group_data: UserGroupUpdate,
    ):
        group = UserGroupRepository.get_group_by_id(
            self.db,
            group_id,
        )

        if not group:
            raise HTTPException(
                status_code=404,
                detail="Group not found."
            )

        if (
            group_data.name
            and group_data.name != group.name
        ):
            existing = UserGroupRepository.get_group_by_name(
                self.db,
                group_data.name,
            )

            if existing:
                raise HTTPException(
                    status_code=400,
                    detail="Group name already exists."
                )

            group.name = group_data.name

        if group_data.description is not None:
            group.description = group_data.description

        return UserGroupRepository.update_group(
            self.db,
            group,
        )

    def delete_group(self, group_id: int):
        group = UserGroupRepository.get_group_by_id(
            self.db,
            group_id,
        )

        if not group:
            raise HTTPException(
                status_code=404,
                detail="Group not found."
            )

        UserGroupRepository.delete_group(
            self.db,
            group,
        )

        return {
            "message": "Group deleted successfully."
        }

    # --------------------------------------------------
    # MEMBERSHIPS
    # --------------------------------------------------

    def add_user_to_group(
        self,
        group_id: int,
        user_id: str,
    ):
        group = UserGroupRepository.get_group_by_id(
            self.db,
            group_id,
        )

        if not group:
            raise HTTPException(
                status_code=404,
                detail="Group not found."
            )

        membership = UserGroupRepository.get_membership(
            self.db,
            user_id,
            group_id,
        )

        if membership:
            raise HTTPException(
                status_code=400,
                detail="User already belongs to this group."
            )

        membership = UserGroupMembership(
            group_id=group_id,
            user_id=user_id,
        )

        return UserGroupRepository.add_membership(
            self.db,
            membership,
        )

    def get_group_members(
        self,
        group_id: int,
    ):
        group = UserGroupRepository.get_group_by_id(
            self.db,
            group_id,
        )

        if not group:
            raise HTTPException(
                status_code=404,
                detail="Group not found."
            )

        return group.memberships

    def remove_user_from_group(
        self,
        group_id: int,
        user_id: str,
    ):
        membership = UserGroupRepository.get_membership(
            self.db,
            user_id,
            group_id,
        )

        if not membership:
            raise HTTPException(
                status_code=404,
                detail="Membership not found."
            )

        UserGroupRepository.remove_membership(
            self.db,
            membership,
        )

        return {
            "message": "User removed from group successfully."
        }

    def get_user_groups(
        self,
        user_id: str,
    ):
        return UserGroupRepository.get_user_groups(
            self.db,
            user_id,
        )