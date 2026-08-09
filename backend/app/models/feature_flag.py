from sqlalchemy import (
    Column,
    Integer,
    String,
    Boolean,
    DateTime,
    ForeignKey,
    Index,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database.database import Base


class FeatureFlag(Base):
    __tablename__ = "feature_flags"

    __table_args__ = (
        Index("ix_feature_flags_key", "key"),
        Index("ix_feature_flags_environment_id", "environment_id"),
    )

    id = Column(Integer, primary_key=True, index=True)
    key = Column(String(100), unique=True, nullable=False)
    name = Column(String(100), nullable=False)
    description = Column(String(255))
    type = Column(String(20), default="boolean")
    default_value = Column(Boolean, default=False)
    enabled = Column(Boolean, default=False)
    rollout_percentage = Column(
    Integer,
    nullable=False,
    default=0,
    )
    owner_team = Column(String(100))

    environment_id = Column(
        Integer,
        ForeignKey("environments.id"),
        nullable=False,
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )
    targeting_rules = relationship(
        "TargetingRule",
        back_populates="feature_flag",
        cascade="all, delete-orphan",
    )

    environment = relationship(
        "Environment",
        back_populates="feature_flags",
    )

    overrides = relationship(
        "FeatureFlagOverride",
        back_populates="feature_flag",
        cascade="all, delete-orphan",
    )
    cleanup_candidates = relationship(
    "CleanupCandidate",
    back_populates="feature_flag",
    cascade="all, delete-orphan",
    )


    