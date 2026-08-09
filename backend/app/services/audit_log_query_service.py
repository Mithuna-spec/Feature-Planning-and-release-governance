from sqlalchemy.orm import Session

from app.repositories.audit_log_repository import AuditLogRepository


class AuditLogQueryService:

    @staticmethod
    def get_all(
        db: Session,
        page: int = 1,
        limit: int = 20,
        search: str | None = None,
        environment_id: int | None = None,
        action: str | None = None,
        actor: str | None = None,
        start_date: str | None = None,
        end_date: str | None = None,
        sort: str = "desc",
    ):
        return AuditLogRepository.get_all(
            db=db,
            page=page,
            limit=limit,
            search=search,
            environment_id=environment_id,
            action=action,
            actor=actor,
            start_date=start_date,
            end_date=end_date,
            sort=sort,
        )

    @staticmethod
    def get_by_flag(
        db: Session,
        flag_id: int,
    ):
        return AuditLogRepository.get_by_flag(
            db,
            flag_id,
        )