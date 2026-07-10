from sqlalchemy.orm import Session

from app.models.environment import Environment


class EnvironmentRepository:

    @staticmethod
    def get_by_id(
        db: Session,
        environment_id: int,
    ):
        return (
            db.query(Environment)
            .filter(Environment.id == environment_id)
            .first()
        )