from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models.cleanup_candidate import CleanupCandidate
from app.repositories.cleanup_candidate_repository import (
    CleanupCandidateRepository,
)
from app.repositories.feature_flag_repository import (
    FeatureFlagRepository,
)


class CleanupService:

    CLEANUP_THRESHOLD_DAYS = 30

    @staticmethod
    def scan_flags(db: Session):

        # Remove previous suggestions
        #CleanupCandidateRepository.delete_all(db)

        flags = FeatureFlagRepository.get_all(db)

        now = datetime.now(timezone.utc)

        for flag in flags:

            if flag.updated_at is None:
                continue

            flag_updated = flag.updated_at

            if flag_updated.tzinfo is None:
                flag_updated = flag_updated.replace(
                    tzinfo=timezone.utc
                )

            days = (now - flag_updated).days

            reason = None
            if (
                flag.rollout_percentage == 100
                and days >= CleanupService.CLEANUP_THRESHOLD_DAYS
            ):
                reason = "FULLY_ROLLED_OUT"

            elif (
                flag.enabled is False
                and days >= CleanupService.CLEANUP_THRESHOLD_DAYS
            ):
                reason = "FULLY_DISABLED"

            existing = CleanupCandidateRepository.get_by_flag_id(
                db,
                flag.id,
            )

            if reason is None:

                if existing:

                    CleanupCandidateRepository.delete(
                        db,
                        existing,
                    )

                continue

            if reason:

                if existing:

                    CleanupCandidateRepository.update(
                        db,
                        existing,
                        days,
                        reason,
                    )

                else:

                    candidate = CleanupCandidate(
                        feature_flag_id=flag.id,
                        reason=reason,
                        days_in_state=days,
                        reviewed=False,
                    )

                    CleanupCandidateRepository.create(
                        db,
                        candidate,
                    )

    @staticmethod
    def get_cleanup_suggestions(db: Session):
        return CleanupCandidateRepository.get_unreviewed(db)

    @staticmethod
    def mark_reviewed(
        db: Session,
        candidate_id: int,
    ):
        candidate = CleanupCandidateRepository.get_by_id(
            db,
            candidate_id,
        )

        if candidate is None:
            return None

        return CleanupCandidateRepository.mark_reviewed(
            db,
            candidate,
        )