from app.db.database import engine

from app.db.models.incident import Incident
from app.db.models.incident_event import IncidentEvent

from app.db.base import Base


Base.metadata.create_all(
    bind=engine
)