from sqlalchemy.orm import Session

from app.models.user import User


class UserRepository:

    @staticmethod
    def get_by_email(
        db: Session,
        email: str,
    ):
        return (
            db.query(User)
            .filter(User.email == email)
            .first()
        )


    @staticmethod
    def get_all(db: Session):
        return db.query(User).all()

    
    @staticmethod
    def get_by_id(
        db: Session,
        user_id: int,
    ):
        return (
            db.query(User)
            .filter(User.id == user_id)
            .first()
        )

    @staticmethod
    def email_exists(
        db: Session,
        email: str,
    ) -> bool:
        return (
            db.query(User)
            .filter(User.email == email)
            .first()
            is not None
        )

    @staticmethod
    def create_user(
        db: Session,
        user: User,
    ):
        db.add(user)
        db.commit()
        db.refresh(user)
        return user

    @staticmethod
    def update_user(
        db: Session,
        user: User,
    ):
        db.commit()
        db.refresh(user)
        return user

    @staticmethod
    def delete_user(
        db: Session,
        user: User,
    ):
        db.delete(user)
        db.commit()