from fastapi import APIRouter

from app.agents.rag_agent import (
    answer_from_docs
)

from app.schemas.query import QueryRequest

router = APIRouter(
    prefix="/rag",
    tags=["RAG"]
)

@router.post("/query")
def rag_query(
    payload: QueryRequest
):

    return answer_from_docs(
        payload.question
    )