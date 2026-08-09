from sqlalchemy import (
    Column,
    Integer,
    String,
    Boolean,
    DateTime,
    ForeignKey,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database.database import Base


class CleanupCandidate(Base):
    __tablename__ = "cleanup_candidates"

    id = Column(Integer, primary_key=True, index=True)

    feature_flag_id = Column(
        Integer,
        ForeignKey("feature_flags.id"),
        nullable=False,
    )

    reason = Column(
        String(50),
        nullable=False,
    )

    days_in_state = Column(
        Integer,
        nullable=False,
        default=0,
    )

    reviewed = Column(
        Boolean,
        default=False,
        nullable=False,
    )

    reviewed_at = Column(
        DateTime(timezone=True),
        nullable=True,
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
    )

    feature_flag = relationship(
        "FeatureFlag",
        back_populates="cleanup_candidates",
    )