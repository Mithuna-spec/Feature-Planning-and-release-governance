# from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
# from sqlalchemy.orm import relationship
# from sqlalchemy.sql import func

# from app.database.database import Base


# class TargetingRule(Base):
#     __tablename__ = "targeting_rules"

#     id = Column(Integer, primary_key=True, index=True)

#     flag_id = Column(
#         Integer,
#         ForeignKey("feature_flags.id"),
#         nullable=False,
#         index=True,
#     )

#     rule_type = Column(String(50), nullable=False)
#     target_value = Column(String(255), nullable=False)
#     priority = Column(Integer, default=1)
#     rollout_percentage = Column(Integer, default=100)

#     created_at = Column(
#         DateTime(timezone=True),
#         server_default=func.now(),
#     )

#     feature_flag = relationship("FeatureFlag")

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database.database import Base


class TargetingRule(Base):
    __tablename__ = "targeting_rules"

    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    flag_id = Column(
        Integer,
        ForeignKey("feature_flags.id"),
        nullable=False,
        index=True,
    )

    # user | group | percentage
    rule_type = Column(
        String(50),
        nullable=False,
    )

    # user_id or group_name
    target_value = Column(
        String(255),
        nullable=True,
    )

    # Rule execution priority
    priority = Column(
        Integer,
        default=1,
    )

    # Used only for percentage rollout
    rollout_percentage = Column(
        Integer,
        default=100,
    )

    # Enable/Disable a rule without deleting it
    enabled = Column(
        Boolean,
        default=True,
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
    )

    feature_flag = relationship(
        "FeatureFlag",
        back_populates="targeting_rules",
    )