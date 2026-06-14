# from langchain_groq import ChatGroq
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
import os
from dotenv import load_dotenv

load_dotenv()

llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    google_api_key=os.getenv("GOOGLE_API_KEY")
)

    # llm = ChatGroq(
    #     model="llama-3.3-70b-versatile",
    #     api_key=os.getenv("GROQ_API_KEY")
    # )

prompt = ChatPromptTemplate.from_template(
"""
You are a PostgreSQL expert.

Table:

incidents(
    id,
    title,
    severity,
    created_at
)

Return ONLY executable PostgreSQL SQL.

Do not use markdown.
Do not use ```sql.
Do not provide explanations.

Question:

{question}
"""
)
def generate_sql(question: str):

    chain = prompt | llm

    result = chain.invoke({
        "question": question
    })

    sql = result.content

    sql = sql.replace("```sql", "")
    sql = sql.replace("```", "")
    sql = sql.strip()

    return sql