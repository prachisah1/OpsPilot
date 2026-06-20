from app.agents.sql_agent import llm


def analyze_incident(
    message: str
):

    prompt = f"""
You are an SRE Incident Analyst.

Incident:

{message}

Classify:

Severity:
Category:
Reason:

Return only:

Severity: <value>

Category: <value>

Reason: <value>
"""

    response = llm.invoke(
        prompt
    )

    return response.content