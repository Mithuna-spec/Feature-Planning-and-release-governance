from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.environment import Environment
from app.schemas.environment import (
    EnvironmentCreate,
    EnvironmentUpdate,
    EnvironmentResponse
)

router = APIRouter(prefix="/environments", tags=["Environments"])


@router.get("/", response_model=list[EnvironmentResponse])
def get_environments(db: Session = Depends(get_db)):
    return db.query(Environment).all()

@router.post("/", response_model=EnvironmentResponse)
def create_environment(
    environment: EnvironmentCreate,
    db: Session = Depends(get_db)
):
    db_environment = Environment(
        name=environment.name,
        description=environment.description
    )

    db.add(db_environment)
    db.commit()
    db.refresh(db_environment)

    return db_environment

@router.put("/{environment_id}", response_model=EnvironmentResponse)
def update_environment(
    environment_id: int,
    environment: EnvironmentUpdate,
    db: Session = Depends(get_db)
):
    db_environment = (
        db.query(Environment)
        .filter(Environment.id == environment_id)
        .first()
    )

    if not db_environment:
        raise HTTPException(status_code=404, detail="Environment not found")

    db_environment.name = environment.name
    db_environment.description = environment.description

    db.commit()
    db.refresh(db_environment)

    return db_environment


@router.delete("/{environment_id}")
def delete_environment(
    environment_id: int,
    db: Session = Depends(get_db)
):
    db_environment = (
        db.query(Environment)
        .filter(Environment.id == environment_id)
        .first()
    )

    if not db_environment:
        raise HTTPException(status_code=404, detail="Environment not found")

    db.delete(db_environment)
    db.commit()

    return {"message": "Environment deleted successfully"}