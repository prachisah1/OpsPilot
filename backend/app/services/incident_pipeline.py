from app.agents.monitoring_agent import analyze_incident
from app.agents.recovery_agent import get_recovery_steps
from app.db.database import SessionLocal
from app.services.incident_event_service import create_event
import json
from app.websocket.manager import manager


async def process_incident(
    message: str
):

    severity = ""
    category = ""
    reason = ""

    analysis = analyze_incident(
        message
    )

    for line in analysis.split("\n"):

        if line.startswith("Severity:"):

            severity = line.replace(
                "Severity:",
                ""
            ).strip()

        elif line.startswith("Category:"):

            category = line.replace(
                "Category:",
                ""
            ).strip()

        elif line.startswith("Reason:"):

            reason = line.replace(
                "Reason:",
                ""
            ).strip()

    recovery_steps = get_recovery_steps(
        category
    )

    db = SessionLocal()

    try:

        create_event(
            db=db,
            message=message,
            severity=severity,
            category=category,
            reason=reason
        )
        payload = {

        "type": "NEW_INCIDENT",

        "message": message,

        "severity": severity,

        "category": category,

        "reason": reason

    }
        await manager.broadcast(
        json.dumps(payload)
    )

    finally:

        db.close()

    return {
        "severity": severity,
        "category": category,
        "reason": reason,
        "recovery_steps": recovery_steps
    }