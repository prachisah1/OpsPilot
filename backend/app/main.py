from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes.rag import router as rag_router

from app.api.routes.health import router as health_router
from app.core.config import settings

from app.api.routes.incidents import router as incident_router
from app.api.routes.ai import router as ai_router
from app.api.routes.monitoring import router as monitoring_router
from app.api.routes.events import (router as event_router)
from app.api.routes.analytics import (router as analytics_router)
from app.websocket.routes import router as websocket_router

app = FastAPI(
    title=settings.APP_NAME
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router)
app.include_router(incident_router)
app.include_router(ai_router)
app.include_router(rag_router)
app.include_router(monitoring_router)
app.include_router(event_router)
app.include_router(analytics_router)
app.include_router(websocket_router)
@app.get("/")
def root():

    return {
        "message": "Welcome to OpsPilot"
    }