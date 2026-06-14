from langgraph.graph import StateGraph, END

from app.agents.state import AgentState
from app.agents.sql_agent import generate_sql, llm

from app.db.database import SessionLocal
from app.services.sql_service import run_sql


FORBIDDEN = [
    "DROP",
    "DELETE",
    "TRUNCATE",
    "ALTER",
    "UPDATE"
]


def planner_node(
    state: AgentState
):
    print(
        f"Planning query: {state['question']}"
    )

    return state


def sql_generator_node(
    state: AgentState
):
    sql = generate_sql(
        state["question"]
    )

    state["sql_query"] = sql

    return state


def validate_sql_node(
    state: AgentState
):
    sql = state["sql_query"].upper()

    for keyword in FORBIDDEN:

        if keyword in sql:

            raise Exception(
                f"Forbidden SQL detected: {keyword}"
            )

    return state


def execute_sql_node(
    state: AgentState
):
    db = SessionLocal()

    try:

        result = run_sql(
            db,
            state["sql_query"]
        )

        state["query_result"] = str(result)

    finally:

        db.close()

    return state


def response_node(
    state: AgentState
):
    prompt = f"""
User Question:

{state['question']}

Database Result:

{state['query_result']}

Answer the user in plain English.

Do not mention SQL.

Keep response concise.
"""

    response = llm.invoke(
        prompt
    )

    state["final_response"] = response.content

    return state


workflow = StateGraph(
    AgentState
)


workflow.add_node(
    "planner",
    planner_node
)

workflow.add_node(
    "sql_generator",
    sql_generator_node
)

workflow.add_node(
    "validator",
    validate_sql_node
)

workflow.add_node(
    "executor",
    execute_sql_node
)

workflow.add_node(
    "responder",
    response_node
)


workflow.set_entry_point(
    "planner"
)


workflow.add_edge(
    "planner",
    "sql_generator"
)

workflow.add_edge(
    "sql_generator",
    "validator"
)

workflow.add_edge(
    "validator",
    "executor"
)

workflow.add_edge(
    "executor",
    "responder"
)

workflow.add_edge(
    "responder",
    END
)

graph = workflow.compile()