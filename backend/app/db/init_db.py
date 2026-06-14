from app.db.database import engine
from app.db.models.incident import Base

Base.metadata.create_all(bind=engine)