from sqlalchemy import text

def run_sql(db, sql: str):

    result = db.execute(
        text(sql)
    )

    return [
        dict(row._mapping)
        for row in result
    ]