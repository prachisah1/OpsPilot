from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.dependencies import get_db
from app.schemas.query import QueryRequest
from app.agents.sql_agent import generate_sql
from app.services.sql_service import run_sql
from app.agents.workflow import graph

router = APIRouter()

@router.post("/query")
def ai_query(
    payload: QueryRequest
):

    result = graph.invoke(
        {
            "question": payload.question,
            "sql_query": None,
            "query_result": None,
            "final_response": None
        }
    )

    return {
        "answer": result[
            "final_response"
        ],
        "sql": result[
            "sql_query"
        ]
    }