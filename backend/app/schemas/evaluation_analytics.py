from datetime import datetime

from pydantic import BaseModel


class EvaluationAnalyticsResponse(BaseModel):
    hour_bucket: datetime
    count: int

    class Config:
        from_attributes = True