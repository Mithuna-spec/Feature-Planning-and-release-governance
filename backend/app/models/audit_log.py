from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database.database import Base


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)

    flag_id = Column(
        Integer,
        ForeignKey("feature_flags.id"),
        nullable=False,
        index=True,
    )

    actor = Column(String(100), nullable=False)

    action = Column(String(100), nullable=False)

    old_value = Column(Text)

    new_value = Column(Text)

    environment_id = Column(
        Integer,
        ForeignKey("environments.id"),
        nullable=False,
        index=True,
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
    )

    feature_flag = relationship("FeatureFlag")
    environment = relationship("Environment")

    @property
    def flag_key(self) -> str | None:
        return self.feature_flag.key if self.feature_flag else None

    @property
    def environment_name(self) -> str | None:
        return self.environment.name if self.environment else None