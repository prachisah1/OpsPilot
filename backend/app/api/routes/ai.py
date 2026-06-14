from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.dependencies import get_db
from app.schemas.query import QueryRequest
from app.agents.sql_agent import generate_sql
from app.services.sql_service import run_sql

router = APIRouter()

@router.post("/query")
def ai_query(
    payload: QueryRequest,
    db: Session = Depends(get_db)
):
    sql = generate_sql(payload.question)

    result = run_sql(
        db,
        sql
    )

    return {
        "generated_sql": sql,
        "result": result
    }