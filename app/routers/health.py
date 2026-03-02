"""
Health-check endpoint.
"""
from fastapi import APIRouter

router = APIRouter(tags=["Health"])


@router.get("/")
def health_check():
    return {"status": "ok", "message": "Blog Writer Agent API is running"}
