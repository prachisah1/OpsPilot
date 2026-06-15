from app.rag.retriever import retrieve_docs
from app.agents.sql_agent import llm


def answer_from_docs(
    question: str
):

    docs = retrieve_docs(
        question
    )

    context = "\n".join(
        [
            doc.page_content
            for doc in docs
        ]
    )

    prompt = f"""
You are an operations support assistant.

Answer ONLY from the provided context.
If the answer is not present in the context, say:
"I could not find that information in the runbooks."

Context:

{context}

Question:

{question}
"""

    response = llm.invoke(
        prompt
    )

    return {
    "answer": response.content,
    "sources": [
        doc.metadata.get("source")
        for doc in docs
    ]
}