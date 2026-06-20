from typing import TypedDict
from typing import Optional


class AgentState(TypedDict):

    question: str

    route: Optional[str]

    sql_query: Optional[str]

    sql_result: Optional[str]

    rag_result: Optional[str]

    final_response: Optional[str]