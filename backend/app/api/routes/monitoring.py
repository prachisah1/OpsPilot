from fastapi import APIRouter
from app.schemas.monitoring import IncidentEvent
from app.services.incident_pipeline import process_incident
router = APIRouter(
    prefix="/monitor",
    tags=["Monitoring"]
)

@router.post("/analyze")
async def analyze(
    payload: IncidentEvent
):

    return await process_incident(
        payload.message
    )