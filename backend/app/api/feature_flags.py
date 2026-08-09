from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.schemas.feature_flag import (
    FeatureFlagCreate,
    FeatureFlagUpdate,
    FeatureFlagResponse,
)
from app.services.feature_flag_service import FeatureFlagService
from app.utils.security import get_current_user
from app.models.user import User

router = APIRouter(
    prefix="/flags",
    tags=["Feature Flags"]
)


@router.post("/", response_model=FeatureFlagResponse)
def create_flag(
    flag: FeatureFlagCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    actor = current_user.name if current_user.name else current_user.email
    return FeatureFlagService.create_flag(db, flag, actor=actor)


@router.get("/", response_model=list[FeatureFlagResponse])
def get_flags(
    db: Session = Depends(get_db)
):
    return FeatureFlagService.get_all_flags(db)


@router.get("/{key}", response_model=FeatureFlagResponse)
def get_flag(
    key: str,
    db: Session = Depends(get_db)
):
    return FeatureFlagService.get_flag_by_key(db, key)


@router.put("/{key}", response_model=FeatureFlagResponse)
def update_flag(
    key: str,
    flag: FeatureFlagUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    actor = current_user.name if current_user.name else current_user.email
    return FeatureFlagService.update_flag(
        db,
        key,
        flag,
        actor=actor,
    )
@router.get(
    "/environment/{environment_id}",
    response_model=list[FeatureFlagResponse],
)
def get_flags_by_environment(
    environment_id: int,
    db: Session = Depends(get_db),
):
    return FeatureFlagService.get_flags_by_environment(
        db,
        environment_id,
    )