from sql_agent import generate_sql

sql = generate_sql(
    "How many high severity incidents exist?"
)

print(sql)