from langgraph.graph import StateGraph, END

from app.agents.state import AgentState
from app.agents.sql_agent import generate_sql, llm
from app.agents.planner import decide_route
from app.agents.rag_agent import answer_from_docs

from app.db.database import SessionLocal
from app.services.sql_service import run_sql


FORBIDDEN = [
    "DROP",
    "DELETE",
    "TRUNCATE",
    "ALTER",
    "UPDATE"
]


def planner_node(state):

    route = decide_route(
        state["question"]
    )

    print("Planner Selected:", route)

    state["route"] = route

    return state

def sql_node(
    state: AgentState
):

    sql = generate_sql(
        state["question"]
    )

    state["sql_query"] = sql

    sql_upper = sql.upper()

    for keyword in FORBIDDEN:

        if keyword in sql_upper:

            raise Exception(
                f"Forbidden SQL detected: {keyword}"
            )

    db = SessionLocal()

    try:

        result = run_sql(
            db,
            sql
        )

        state["sql_result"] = str(result)

    finally:

        db.close()

    return state


def rag_node(
    state: AgentState
):

    result = answer_from_docs(
        state["question"]
    )

    state["rag_result"] = result["answer"]

    return state


def response_node(
    state: AgentState
):

    prompt = f"""
Question:

{state['question']}

SQL Result:

{state.get('sql_result', '')}

RAG Result:

{state.get('rag_result', '')}

Provide one concise answer.

If both results exist, combine them.
If only one exists, use that.
"""

    response = llm.invoke(
        prompt
    )

    state["final_response"] = response.content

    return state


def route_decision(
    state: AgentState
):

    route = state["route"]

    if route == "SQL":
        return "sql"

    if route == "RAG":
        return "rag"

    return "both"


workflow = StateGraph(
    AgentState
)


workflow.add_node(
    "planner",
    planner_node
)

workflow.add_node(
    "sql",
    sql_node
)

workflow.add_node(
    "rag",
    rag_node
)

workflow.add_node(
    "response",
    response_node
)


workflow.set_entry_point(
    "planner"
)


workflow.add_conditional_edges(
    "planner",
    route_decision,
    {
        "sql": "sql",
        "rag": "rag",
        "both": "sql"
    }
)


workflow.add_edge(
    "sql",
    "rag"
)

workflow.add_edge(
    "rag",
    "response"
)

workflow.add_edge(
    "response",
    END
)


graph = workflow.compile()