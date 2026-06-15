from langchain_community.vectorstores import FAISS

from langchain_google_genai import GoogleGenerativeAIEmbeddings

from dotenv import load_dotenv


from pathlib import Path

load_dotenv()

embeddings = GoogleGenerativeAIEmbeddings(
    model="models/gemini-embedding-001"
)

BASE_DIR = Path(__file__).resolve().parents[2]

FAISS_PATH = BASE_DIR / "faiss_index"

db = FAISS.load_local(
    str(FAISS_PATH),
    embeddings,
    allow_dangerous_deserialization=True
)

def retrieve_docs(
    question: str
):

    docs = db.similarity_search(
        question,
        k=3
    )

    return docs
