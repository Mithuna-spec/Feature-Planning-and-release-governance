from datetime import datetime
from sqlalchemy.orm import Session

from app.models.cleanup_candidate import CleanupCandidate


class CleanupCandidateRepository:

    @staticmethod
    def get_all(db: Session):
        return (
            db.query(CleanupCandidate)
            .order_by(CleanupCandidate.created_at.desc())
            .all()
        )
        

    @staticmethod
    def get_unreviewed(db: Session):
        return (
            db.query(CleanupCandidate)
            .filter(
                CleanupCandidate.reviewed == False
            )
            .order_by(CleanupCandidate.created_at.desc())
            .all()
        )

    @staticmethod
    def get_by_flag_id(
        db: Session,
        feature_flag_id: int,
    ):
        return (
            db.query(CleanupCandidate)
            .filter(
                CleanupCandidate.feature_flag_id == feature_flag_id
            )
            .first()
        )

    @staticmethod
    def create(
        db: Session,
        candidate: CleanupCandidate,
    ):
        db.add(candidate)
        db.commit()
        db.refresh(candidate)
        return candidate

    @staticmethod
    def mark_reviewed(
        db: Session,
        candidate: CleanupCandidate,
    ):
        candidate.reviewed = True
        candidate.reviewed_at = datetime.utcnow()

        db.commit()
        db.refresh(candidate)

        return candidate

    @staticmethod
    def delete_all(
        db: Session,
    ):
        db.query(CleanupCandidate).delete()
        db.commit()

    @staticmethod
    def get_by_id(
        db: Session,
        candidate_id: int,
    ):
        return (
            db.query(CleanupCandidate)
            .filter(
                CleanupCandidate.id == candidate_id
            )
            .first()
        )

    @staticmethod
    def update(
        db: Session,
        candidate: CleanupCandidate,
        days_in_state: int,
        reason: str,
    ):
        candidate.days_in_state = days_in_state
        candidate.reason = reason

        db.commit()
        db.refresh(candidate)

        return candidate

    @staticmethod
    def delete(
        db: Session,
        candidate: CleanupCandidate,
    ):
        db.delete(candidate)
        db.commit()