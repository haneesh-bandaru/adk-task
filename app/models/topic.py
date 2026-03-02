"""
Pydantic models for blog topics.
"""
from typing import Optional
from pydantic import BaseModel


class Topic(BaseModel):
    id: str
    title: str
    description: str
    keywords: list[str]
    target_audience: str
    tone: str
    status: str = "backlog"          # backlog | generating | draft_ready
    draft_content: Optional[str] = None


class StatusUpdate(BaseModel):
    status: str


class CreateTopicRequest(BaseModel):
    title: str
    description: str
    keywords: list[str] = []
    target_audience: str = "General audience"
    tone: str = "Professional, informative"
