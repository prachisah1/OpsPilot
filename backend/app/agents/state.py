from typing import TypedDict
from typing import Optional


class AgentState(TypedDict):

    question: str

    sql_query: Optional[str]

    query_result: Optional[str]

    final_response: Optional[str]