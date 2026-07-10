from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship

from app.database.database import Base


class UserGroupMembership(Base):
    __tablename__ = "user_group_memberships"

    id = Column(Integer, primary_key=True, index=True)

    group_id = Column(
        Integer,
        ForeignKey("user_groups.id"),
        nullable=False,
    )

    user_id = Column(
        String(100),
        nullable=False,
        index=True,
    )

    group = relationship(
        "UserGroup",
        back_populates="memberships",
    )