from pydantic import BaseModel


class IncidentAnalysis(BaseModel):

    severity: str
    category: str
    reason: str
    recovery_steps: str