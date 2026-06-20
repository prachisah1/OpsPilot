from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import DateTime

from datetime import datetime

from app.db.base import Base

class IncidentEvent(Base):

    __tablename__ = "incident_events"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    message = Column(
        String,
        nullable=False
    )

    severity = Column(
        String,
        nullable=False
    )

    category = Column(
        String,
        nullable=False
    )

    reason = Column(
        String,
        nullable=False
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )