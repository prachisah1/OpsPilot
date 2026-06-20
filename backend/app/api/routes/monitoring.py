from fastapi import APIRouter
from app.schemas.monitoring import IncidentEvent
from app.agents.monitoring_agent import analyze_incident
from app.services.incident_pipeline import ( process_incident)
router = APIRouter(
    prefix="/monitor",
    tags=["Monitoring"]
)

@router.post("/analyze")
def analyze(
    payload: IncidentEvent
):

    return process_incident(
        payload.message
    )