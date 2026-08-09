from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.services.cleanup_service import CleanupService

router = APIRouter(
    prefix="/cleanup",
    tags=["Cleanup"],
)


@router.post("/scan")
def scan_cleanup(
    db: Session = Depends(get_db),
):
    CleanupService.scan_flags(db)

    return {
        "message": "Cleanup scan completed successfully."
    }


@router.get("/suggestions")
def get_cleanup_suggestions(
    db: Session = Depends(get_db),
):
    return CleanupService.get_cleanup_suggestions(db)


@router.post("/{candidate_id}/review")
def mark_reviewed(
    candidate_id: int,
    db: Session = Depends(get_db),
):

    candidate = CleanupService.mark_reviewed(
        db,
        candidate_id,
    )

    if candidate is None:
        raise HTTPException(
            status_code=404,
            detail="Cleanup candidate not found",
        )

    return {
        "message": "Cleanup suggestion marked as reviewed."
    }