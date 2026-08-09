from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.schemas.evaluation import (
    EvaluationRequest,
    EvaluationResponse,
)
from app.services.evaluation_service import EvaluationService

router = APIRouter(
    prefix="/evaluate",
    tags=["Evaluation"],
)


@router.post("/", response_model=EvaluationResponse)
def evaluate_flag(
    request: EvaluationRequest,
    fastapi_request: Request,
    db: Session = Depends(get_db),
):
    return EvaluationService.evaluate_flag(
        db,
        request,
        fastapi_request,
    )