"""
Blog Writer Agent API — FastAPI application entry point.
"""
import os
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import logger
from app.routers import health_router, chat_router, topics_router, ag_ui_router

app = FastAPI(title="Blog Writer AGI API")

# ── CORS ─────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Register routers ────────────────────────────────────────────────
app.include_router(health_router)
app.include_router(chat_router)
app.include_router(topics_router)
app.include_router(ag_ui_router)

if __name__ == "__main__":
    if not os.environ.get("GOOGLE_API_KEY"):
        logger.warning("GOOGLE_API_KEY not set in .env — agents will fail.")
    uvicorn.run("app.main:app", host="0.0.0.0", port=8080, reload=True)