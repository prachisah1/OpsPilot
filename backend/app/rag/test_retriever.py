from app.rag.retriever import retrieve_docs

docs = retrieve_docs(
    "How do we recover from a payment gateway outage?"
)

for doc in docs:
    print(doc.page_content)
    print("=" * 50)