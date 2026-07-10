# from typing import Optional

# from pydantic import BaseModel


# class UserContext(BaseModel):
#     id: Optional[int] = None
#     email: Optional[str] = None


# class EvaluationRequest(BaseModel):
#     flag_key: str

#     environment_id: int

#     user_id: Optional[str] = None

#     group: Optional[str] = None


# class EvaluationResponse(BaseModel):
#     flag_key: str
#     value: bool
#     reason: str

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