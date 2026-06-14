from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.dependencies import get_db

from app.schemas.incident import (
    IncidentCreate,
    IncidentResponse
)

from app.services.incident_service import (
    create_incident,
    get_all_incidents
)

router = APIRouter(
    prefix="/incidents",
    tags=["Incidents"]
)


@router.post(
    "/",
    response_model=IncidentResponse
)
def create_incident_endpoint(
    payload: IncidentCreate,
    db: Session = Depends(get_db)
):

    return create_incident(
        db=db,
        title=payload.title,
        severity=payload.severity
    )


@router.get(
    "/",
    response_model=list[IncidentResponse]
)
def get_incidents_endpoint(
    db: Session = Depends(get_db)
):

    return get_all_incidents(db)