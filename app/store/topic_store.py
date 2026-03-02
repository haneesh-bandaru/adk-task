"""
In-memory topic storage with seed data and CRUD helpers.
"""
import uuid
from typing import Optional

from app.config import logger
from app.models.topic import Topic, CreateTopicRequest


# ── In-memory store ──────────────────────────────────────────────────
TOPICS: dict[str, Topic] = {}

_SEED = [
    Topic(
        id="topic-1",
        title="The Rise of AI Agents in Enterprise Workflows",
        description="Explore how autonomous AI agents are reshaping business operations, from customer service to data analytics pipelines.",
        keywords=["AI agents", "enterprise AI", "workflow automation", "autonomous agents", "business AI"],
        target_audience="CTOs, Engineering Managers, Tech Decision-makers",
        tone="Authoritative, data-driven, forward-looking",
    ),
    Topic(
        id="topic-2",
        title="Zero-Trust Architecture: A Practical Guide for 2026",
        description="Break down the principles of Zero-Trust security and provide a step-by-step implementation roadmap for mid-size companies.",
        keywords=["zero-trust", "cybersecurity", "network security", "identity verification", "micro-segmentation"],
        target_audience="Security Engineers, IT Architects, CISOs",
        tone="Technical, practical, reassuring",
    ),
    Topic(
        id="topic-3",
        title="Building Sustainable SaaS: Green Cloud Strategies",
        description="Examine how SaaS companies can reduce their carbon footprint through efficient cloud architecture and renewable-powered data centers.",
        keywords=["green cloud", "sustainable SaaS", "carbon footprint", "cloud optimization", "ESG tech"],
        target_audience="Cloud Engineers, Product Managers, Sustainability Officers",
        tone="Inspiring, educational, solutions-oriented",
    ),
    Topic(
        id="topic-4",
        title="The Psychology of Developer Experience (DevEx)",
        description="Investigate what makes developers productive and happy, covering tooling, documentation quality, and cognitive load management.",
        keywords=["developer experience", "DevEx", "cognitive load", "developer productivity", "DX tooling"],
        target_audience="Engineering Leaders, DevRel Professionals, Platform Engineers",
        tone="Empathetic, research-backed, conversational",
    ),
    Topic(
        id="topic-5",
        title="From Monolith to Micro-Frontends: A Migration Story",
        description="Tell the story of migrating a large monolithic React application to micro-frontends, including pitfalls, performance wins, and team structure changes.",
        keywords=["micro-frontends", "frontend architecture", "React migration", "module federation", "scalable frontend"],
        target_audience="Senior Frontend Engineers, Tech Leads, Engineering Directors",
        tone="Narrative, honest, technically detailed",
    ),
    Topic(
        id="topic-6",
        title="Prompt Engineering Playbook for Content Teams",
        description="Equip content marketing teams with practical prompt engineering techniques to produce higher-quality AI-assisted copy.",
        keywords=["prompt engineering", "AI copywriting", "content marketing", "LLM prompts", "AI content strategy"],
        target_audience="Content Marketers, Copywriters, Marketing Managers",
        tone="Friendly, actionable, example-rich",
    ),
]

for t in _SEED:
    TOPICS[t.id] = t


# ── CRUD helpers ─────────────────────────────────────────────────────

def list_topics() -> list[Topic]:
    """Return all topics."""
    return list(TOPICS.values())


def get_topic(topic_id: str) -> Optional[Topic]:
    """Return a topic by ID, or None."""
    return TOPICS.get(topic_id)


def create_topic(body: CreateTopicRequest) -> Topic:
    """Create a new topic and store it. Returns the created Topic."""
    topic_id = f"topic-{uuid.uuid4().hex[:8]}"
    topic = Topic(
        id=topic_id,
        title=body.title,
        description=body.description,
        keywords=body.keywords,
        target_audience=body.target_audience,
        tone=body.tone,
    )
    TOPICS[topic_id] = topic
    logger.info(f"Created topic: {topic_id} — {body.title}")
    return topic


def update_status(topic_id: str, status: str) -> Optional[Topic]:
    """Update a topic's status. Returns topic or None."""
    topic = TOPICS.get(topic_id)
    if topic:
        topic.status = status
    return topic


def update_draft(topic_id: str, content: str) -> Optional[Topic]:
    """Store draft content and mark as ready. Returns topic or None."""
    topic = TOPICS.get(topic_id)
    if topic:
        topic.draft_content = content
        topic.status = "draft_ready"
    return topic
