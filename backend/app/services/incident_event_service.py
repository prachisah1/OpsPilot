from app.db.models.incident_event import IncidentEvent

def create_event(
    db,
    message,
    severity,
    category,
    reason
):

    event = IncidentEvent(
        message=message,
        severity=severity,
        category=category,
        reason=reason
    )

    db.add(event)

    db.commit()

    db.refresh(event)

    return event

def get_events(
    db
):

    return db.query(
        IncidentEvent
    ).all()