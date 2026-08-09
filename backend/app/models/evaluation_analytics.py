from sqlalchemy import (
    Column,
    Integer,
    ForeignKey,
    DateTime,
    BigInteger,
)

from sqlalchemy.sql import func

from app.database.database import Base


class EvaluationAnalytics(Base):
    __tablename__ = "evaluation_analytics"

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

    hour_bucket = Column(
        DateTime,
        nullable=False,
        index=True,
    )

    count = Column(
        BigInteger,
        nullable=False,
        default=0,
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
    )