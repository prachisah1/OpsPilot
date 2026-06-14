from sqlalchemy.orm import Session

from app.db.models.incident import Incident


def create_incident(
    db: Session,
    title: str,
    severity: str
):

    incident = Incident(
        title=title,
        severity=severity
    )

    db.add(incident)

    db.commit()

    db.refresh(incident)

    return incident


def get_all_incidents(
    db: Session
):

    return db.query(Incident).all()