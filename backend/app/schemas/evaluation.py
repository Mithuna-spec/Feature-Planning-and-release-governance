from typing import Optional

from pydantic import BaseModel


class EvaluationRequest(BaseModel):
    flag_key: str
    environment_id: int
    user_id: Optional[str] = None
    group: Optional[str] = None


class EvaluationResponse(BaseModel):
    flag_key: str
    value: bool
    reason: str

    # Optional but useful
    matched_rule: Optional[str] = None