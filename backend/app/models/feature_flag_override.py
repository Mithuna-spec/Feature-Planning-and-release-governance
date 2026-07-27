from sqlalchemy import (
    Column,
    Integer,
    Boolean,
    ForeignKey,
    DateTime,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database.database import Base


class FeatureFlagOverride(Base):
    __tablename__ = "feature_flag_overrides"

    __table_args__ = (
        UniqueConstraint(
            "feature_flag_id",
            "environment_id",
            name="uq_flag_environment_override",
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    feature_flag_id = Column(
        Integer,
        ForeignKey("feature_flags.id", ondelete="CASCADE"),
        nullable=False,
    )

    environment_id = Column(
        Integer,
        ForeignKey("environments.id", ondelete="CASCADE"),
        nullable=False,
    )

    enabled = Column(Boolean, nullable=False)
    override_value = Column(Boolean, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

    feature_flag = relationship(
    "FeatureFlag",
    back_populates="overrides",
)

environment = relationship(
    "Environment",
    back_populates="overrides",
)