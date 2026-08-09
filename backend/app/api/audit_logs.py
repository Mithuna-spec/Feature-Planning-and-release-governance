from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.database import get_db
from typing import Optional
from app.schemas.audit_log import AuditLogResponse, PaginatedAuditLogResponse
from app.services.audit_log_query_service import AuditLogQueryService

router = APIRouter(
    prefix="/audit-logs",
    tags=["Audit Logs"],
)


@router.get(
    "/",
    response_model=PaginatedAuditLogResponse,
)
def get_all_logs(
    page: int = 1,
    limit: int = 20,
    search: Optional[str] = None,
    environment_id: Optional[int] = None,
    action: Optional[str] = None,
    actor: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    sort: str = "desc",
    db: Session = Depends(get_db),
):
    return AuditLogQueryService.get_all(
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


@router.get(
    "/flag/{flag_id}",
    response_model=list[AuditLogResponse],
)
def get_logs_by_flag(
    flag_id: int,
    db: Session = Depends(get_db),
):
    return AuditLogQueryService.get_by_flag(
        db,
        flag_id,
    )