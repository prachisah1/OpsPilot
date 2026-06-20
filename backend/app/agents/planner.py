from app.agents.sql_agent import llm

def decide_route(
    question: str
):

    prompt = f"""
You are a routing agent.

Choose exactly one route:

SQL
RAG
BOTH

Rules:

Questions about:
count
number
incidents
severity
database

-> SQL

Questions about:
recovery
runbook
SOP
how to fix
troubleshooting

-> RAG

Questions containing BOTH operational metrics and recovery instructions

-> BOTH

Examples:

How many incidents exist?
SQL

How do we recover from payment outage?
RAG

How many high severity incidents exist and how should they be handled?
BOTH

Return ONLY:
SQL
RAG
or
BOTH

Question:
{question}
"""

    response = llm.invoke(prompt)

    route = response.content.strip()

    print("ROUTE =", route)

    return route