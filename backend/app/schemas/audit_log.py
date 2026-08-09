from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class AuditLogResponse(BaseModel):
    id: int
    flag_id: int
    actor: str
    action: str
    old_value: Optional[str]
    new_value: Optional[str]
    environment_id: int
    created_at: datetime
    flag_key: Optional[str] = None
    environment_name: Optional[str] = None

    class Config:
        from_attributes = True


class PaginatedAuditLogResponse(BaseModel):
    items: list[AuditLogResponse]
    page: int
    limit: int
    total: int
    total_pages: int
    has_next: bool
    has_previous: bool