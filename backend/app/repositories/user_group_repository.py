from sqlalchemy.orm import Session

from app.models.user_group import UserGroup
from app.models.user_group_membership import UserGroupMembership


class UserGroupRepository:

    # --------------------------------------------------
    # GROUPS
    # --------------------------------------------------

    @staticmethod
    def get_all_groups(db: Session):
        return (
            db.query(UserGroup)
            .order_by(UserGroup.name.asc())
            .all()
        )

    @staticmethod
    def get_group_by_id(
        db: Session,
        group_id: int,
    ):
        return (
            db.query(UserGroup)
            .filter(UserGroup.id == group_id)
            .first()
        )

    @staticmethod
    def get_group_by_name(
        db: Session,
        group_name: str,
    ):
        return (
            db.query(UserGroup)
            .filter(UserGroup.name == group_name)
            .first()
        )

    @staticmethod
    def create_group(
        db: Session,
        group: UserGroup,
    ):
        db.add(group)
        db.commit()
        db.refresh(group)
        return group

    @staticmethod
    def update_group(
        db: Session,
        group: UserGroup,
    ):
        db.commit()
        db.refresh(group)
        return group

    @staticmethod
    def delete_group(
        db: Session,
        group: UserGroup,
    ):
        db.delete(group)
        db.commit()

    # --------------------------------------------------
    # MEMBERSHIPS
    # --------------------------------------------------

    @staticmethod
    def get_memberships(
        db: Session,
        user_id: str,
    ):
        return (
            db.query(UserGroupMembership)
            .filter(
                UserGroupMembership.user_id == str(user_id)
            )
            .all()
        )

    @staticmethod
    def get_user_groups(
        db: Session,
        user_id: str,
    ):
        memberships = (
            db.query(UserGroupMembership)
            .join(UserGroup)
            .filter(
                UserGroupMembership.user_id == str(user_id)
            )
            .all()
        )

        return [
            membership.group.name
            for membership in memberships
        ]

    @staticmethod
    def add_membership(
        db: Session,
        membership: UserGroupMembership,
    ):
        db.add(membership)
        db.commit()
        db.refresh(membership)
        return membership

    @staticmethod
    def get_membership(
        db: Session,
        user_id: str,
        group_id: int,
    ):
        return (
            db.query(UserGroupMembership)
            .filter(
                UserGroupMembership.user_id == str(user_id),
                UserGroupMembership.group_id == group_id,
            )
            .first()
        )

    @staticmethod
    def remove_membership(
        db: Session,
        membership: UserGroupMembership,
    ):
        db.delete(membership)
        db.commit()