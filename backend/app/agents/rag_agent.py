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
You are an Enterprise Operations Copilot.

Use the provided context to answer the question.

If the answer is partially available in the context,
provide the best possible answer.

If no relevant information exists,
say:

"I could not find relevant information in the knowledge base."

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