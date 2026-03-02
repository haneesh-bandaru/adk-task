"""
AG-UI SSE endpoint — thin router delegating to generation service.
"""
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from app.store import TOPICS
from app.services.generation import generate_content_stream

router = APIRouter(prefix="/ag-ui", tags=["AG-UI"])


@router.post("/generate/{topic_id}")
async def generate_content(topic_id: str):
    """Start content generation and stream AG-UI events via SSE."""
    if topic_id not in TOPICS:
        raise HTTPException(status_code=404, detail="Topic not found")

    return StreamingResponse(
        generate_content_stream(topic_id),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
