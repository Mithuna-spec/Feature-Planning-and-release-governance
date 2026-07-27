from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.database.redis import invalidate_flag_cache

from app.models.feature_flag import FeatureFlag
from app.models.feature_flag_override import FeatureFlagOverride

from app.schemas.feature_flag_override import (
    FeatureFlagOverrideCreate,
    FeatureFlagOverrideUpdate,
    FeatureFlagOverrideResponse,
)

router = APIRouter(
    prefix="/feature-flag-overrides",
    tags=["Feature Flag Overrides"],
)


@router.post("/", response_model=FeatureFlagOverrideResponse)
def create_override(
    override: FeatureFlagOverrideCreate,
    db: Session = Depends(get_db),
):
    db_override = FeatureFlagOverride(**override.model_dump())

    db.add(db_override)
    db.commit()
    db.refresh(db_override)

    flag = (
        db.query(FeatureFlag)
        .filter(
            FeatureFlag.id == db_override.feature_flag_id
        )
        .first()
    )

    if flag:
        invalidate_flag_cache(
            flag.key,
            flag.environment_id,
        )

    return db_override


@router.get(
    "/flag/{feature_flag_id}",
    response_model=list[FeatureFlagOverrideResponse],
)
def get_overrides(
    feature_flag_id: int,
    db: Session = Depends(get_db),
):
    return (
        db.query(FeatureFlagOverride)
        .filter(
            FeatureFlagOverride.feature_flag_id == feature_flag_id
        )
        .all()
    )


@router.put(
    "/{override_id}",
    response_model=FeatureFlagOverrideResponse,
)
def update_override(
    override_id: int,
    override: FeatureFlagOverrideUpdate,
    db: Session = Depends(get_db),
):
    db_override = (
        db.query(FeatureFlagOverride)
        .filter(
            FeatureFlagOverride.id == override_id
        )
        .first()
    )

    if not db_override:
        raise HTTPException(
            status_code=404,
            detail="Override not found."
        )

    db_override.enabled = override.enabled
    db_override.override_value = override.override_value

    db.commit()
    db.refresh(db_override)

    flag = (
        db.query(FeatureFlag)
        .filter(
            FeatureFlag.id == db_override.feature_flag_id
        )
        .first()
    )

    if flag:
        invalidate_flag_cache(
            flag.key,
            flag.environment_id,
        )

    return db_override


@router.delete("/{override_id}")
def delete_override(
    override_id: int,
    db: Session = Depends(get_db),
):
    db_override = (
        db.query(FeatureFlagOverride)
        .filter(
            FeatureFlagOverride.id == override_id
        )
        .first()
    )

    if not db_override:
        raise HTTPException(
            status_code=404,
            detail="Override not found."
        )

    flag = (
        db.query(FeatureFlag)
        .filter(
            FeatureFlag.id == db_override.feature_flag_id
        )
        .first()
    )

    db.delete(db_override)
    db.commit()

    if flag:
        invalidate_flag_cache(
            flag.key,
            flag.environment_id,
        )

    return {
        "message": "Override deleted successfully"
    }