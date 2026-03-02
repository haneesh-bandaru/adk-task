"""
Routers package — thin HTTP handlers.
"""
from .health import router as health_router
from .chat import router as chat_router
from .topics import router as topics_router
from .ag_ui import router as ag_ui_router

__all__ = ["health_router", "chat_router", "topics_router", "ag_ui_router"]
