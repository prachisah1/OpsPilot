from app.agents.rag_agent import answer_from_docs


def get_recovery_steps(
    category: str
):

    query = f"""
Recovery procedure for {category}
"""

    result = answer_from_docs(
        query
    )

    return result["answer"]