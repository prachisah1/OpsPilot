from pydantic import BaseModel


class IncidentEvent(BaseModel):
    message: str