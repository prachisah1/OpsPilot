from fastapi import APIRouter
from fastapi import Depends

from sqlalchemy.orm import Session

from app.db.dependencies import get_db

from app.services.incident_event_service import (
    get_events
)

router = APIRouter(
    prefix="/events",
    tags=["Events"]
)

@router.get("/")
def get_all_events(
    db: Session = Depends(get_db)
):

    return get_events(
        db
    )