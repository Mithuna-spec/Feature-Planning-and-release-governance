from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.models.feature_flag import FeatureFlag
from app.models.environment import Environment

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


@router.get("/summary")
def get_dashboard_summary(
    environment_id: int = None,
    db: Session = Depends(get_db),
):
    # Count environments
    env_count = db.query(Environment).count()

    # Query flags (optionally filter by environment)
    query = db.query(FeatureFlag)
    if environment_id is not None:
        query = query.filter(FeatureFlag.environment_id == environment_id)

    total_flags = query.count()
    enabled_flags = query.filter(FeatureFlag.enabled == True).count()
    disabled_flags = query.filter(FeatureFlag.enabled == False).count()

    # Recent flags
    recent_flags = query.order_by(FeatureFlag.created_at.desc()).limit(5).all()

    # Format recent flags
    recent_flags_data = []
    for flag in recent_flags:
        recent_flags_data.append({
            "id": flag.id,
            "key": flag.key,
            "name": flag.name,
            "type": flag.type,
            "enabled": flag.enabled,
            "owner_team": flag.owner_team,
            "created_at": flag.created_at.isoformat() if flag.created_at else None,
        })

    return {
        "total_flags": total_flags,
        "enabled": enabled_flags,
        "disabled": disabled_flags,
        "environments": env_count,
        "recent_flags": recent_flags_data,
    }
