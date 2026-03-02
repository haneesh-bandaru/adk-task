"""
Topics CRUD endpoints — thin router delegating to store helpers.
"""
from fastapi import APIRouter, HTTPException

from app.models import CreateTopicRequest
from app.store import topic_store

router = APIRouter(prefix="/topics", tags=["Topics"])


@router.get("")
def list_topics():
    """Return all topics."""
    return topic_store.list_topics()


@router.post("", status_code=201)
def create_topic(body: CreateTopicRequest):
    """Create a custom user topic."""
    return topic_store.create_topic(body)


@router.get("/{topic_id}")
def get_topic(topic_id: str):
    """Return a single topic by ID."""
    topic = topic_store.get_topic(topic_id)
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
    return topic


@router.put("/{topic_id}/status")
def update_topic_status(topic_id: str, body: dict):
    """Update a topic's status."""
    topic = topic_store.update_status(topic_id, body.get("status", ""))
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
    return topic


@router.put("/{topic_id}/draft")
def update_topic_draft(topic_id: str, body: dict):
    """Store a generated draft on a topic."""
    topic = topic_store.update_draft(topic_id, body.get("content", ""))
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
    return topic
