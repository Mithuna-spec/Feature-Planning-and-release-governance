from sqlalchemy.orm import Session

from app.models.audit_log import AuditLog


class AuditLogRepository:

    @staticmethod
    def create(
        db: Session,
        flag_id: int,
        actor: str,
        action: str,
        old_value: str | None,
        new_value: str | None,
        environment_id: int,
    ) -> AuditLog:

        audit_log = AuditLog(
            flag_id=flag_id,
            actor=actor,
            action=action,
            old_value=old_value,
            new_value=new_value,
            environment_id=environment_id,
        )

        db.add(audit_log)
        db.commit()
        db.refresh(audit_log)

        return audit_log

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
        flag_id: int | None = None,
    ):
        from app.models.feature_flag import FeatureFlag
        import math
        from datetime import datetime

        query = db.query(AuditLog)

        # Join FeatureFlag if searching or filtering by flag key/id
        # We can left outer join or inner join depending on search
        if search:
            search_pattern = f"%{search}%"
            # Join FeatureFlag to allow searching flag key
            query = query.join(FeatureFlag, AuditLog.flag_id == FeatureFlag.id, isouter=True).filter(
                (FeatureFlag.key.ilike(search_pattern)) |
                (AuditLog.actor.ilike(search_pattern)) |
                (AuditLog.action.ilike(search_pattern))
            )
        elif flag_id is not None:
            query = query.filter(AuditLog.flag_id == flag_id)

        if environment_id is not None:
            query = query.filter(AuditLog.environment_id == environment_id)

        if action and action != "all":
            query = query.filter(AuditLog.action == action)

        if actor:
            query = query.filter(AuditLog.actor.ilike(f"%{actor}%"))

        if start_date:
            try:
                start_dt = datetime.fromisoformat(start_date.replace("Z", "+00:00"))
                query = query.filter(AuditLog.created_at >= start_dt)
            except ValueError:
                pass

        if end_date:
            try:
                end_dt = datetime.fromisoformat(end_date.replace("Z", "+00:00"))
                query = query.filter(AuditLog.created_at <= end_dt)
            except ValueError:
                pass

        # Sorting
        if sort == "asc":
            query = query.order_by(AuditLog.created_at.asc())
        else:
            query = query.order_by(AuditLog.created_at.desc())

        # Pagination
        total = query.count()
        total_pages = math.ceil(total / limit) if total > 0 else 1

        if page < 1:
            page = 1

        items = query.offset((page - 1) * limit).limit(limit).all()

        return {
            "items": items,
            "page": page,
            "limit": limit,
            "total": total,
            "total_pages": total_pages,
            "has_next": page < total_pages,
            "has_previous": page > 1,
        }

    @staticmethod
    def get_by_flag(
        db: Session,
        flag_id: int,
    ):
        return (
            db.query(AuditLog)
            .filter(AuditLog.flag_id == flag_id)
            .order_by(AuditLog.created_at.desc())
            .all()
        )