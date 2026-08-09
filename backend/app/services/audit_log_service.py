import json
from typing import Any

from sqlalchemy.orm import Session

from app.repositories.audit_log_repository import AuditLogRepository


class AuditLogService:

    @staticmethod
    def log(
        db: Session,
        *,
        flag_id: int,
        actor: str,
        action: str,
        environment_id: int,
        old_value: Any = None,
        new_value: Any = None,
    ):
        """
        Creates an audit log entry.
        """

        old_json = (
            json.dumps(old_value, default=str, indent=2)
            if old_value is not None
            else None
        )

        new_json = (
            json.dumps(new_value, default=str, indent=2)
            if new_value is not None
            else None
        )

        return AuditLogRepository.create(
            db=db,
            flag_id=flag_id,
            actor=actor,
            action=action,
            old_value=old_json,
            new_value=new_json,
            environment_id=environment_id,
        )