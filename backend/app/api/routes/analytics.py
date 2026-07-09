from sqlalchemy import func
from fastapi import APIRouter
from fastapi import Depends
from app.db.models.incident_event import IncidentEvent
from sqlalchemy.orm import Session

from app.db.dependencies import get_db

from app.services.incident_event_service import (
    get_events
)
router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"]
)
@router.get("/summary")
def summary(db: Session = Depends(get_db)):

    total = db.query(IncidentEvent).count()

    return {
        "total_incidents": total
    }
    
@router.get("/severity")
def severity_stats(
    db: Session = Depends(get_db)
):

    result = (
        db.query(
            IncidentEvent.severity,
            func.count().label("count")
        )
        .group_by(
            IncidentEvent.severity
        )
        .all()
    )

    return [
        {
            "severity": row.severity,
            "count": row.count
        }
        for row in result
    ]
    
@router.get("/categories")
def category_stats(
    db: Session = Depends(get_db)
):

    result = (
        db.query(
            IncidentEvent.category,
            func.count().label("count")
        )
        .group_by(
            IncidentEvent.category
        )
        .all()
    )

    return [
        {
            "category": row.category,
            "count": row.count
        }
        for row in result
    ]
    
@router.get("/recent")
def recent_incidents(
    db: Session = Depends(get_db)
):

    return (
        db.query(IncidentEvent)
        .order_by(
            IncidentEvent.created_at.desc()
        )
        .limit(10)
        .all()
    )