"""
AG-UI content generation service.

Runs the ADK sequential pipeline and yields AG-UI protocol events
as SSE-formatted strings.
"""
import json
import time
import uuid
import traceback
import asyncio

from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.genai import types

from app.config import APP_NAME, DEFAULT_USER_ID, logger
from app.store import TOPICS

try:
    from app.agents.workflow import root_agent
except ImportError:
    from app.agents.workflow import workflow as root_agent


# ── Sub-agent metadata ───────────────────────────────────────────────
AGENT_STEP_LABELS = {
    "SeoStrategist": "Researching SEO keywords for this topic…",
    "ResearcherAgent": "Conducting deep research and analysis…",
    "HeadlineGenerator": "Generating compelling headlines…",
    "QualityAuditAgent": "Auditing quality and polishing the draft…",
}

AGENT_ORDER = ["SeoStrategist", "ResearcherAgent", "HeadlineGenerator", "QualityAuditAgent"]


# ── Helpers ──────────────────────────────────────────────────────────

def _ts() -> int:
    """Current timestamp in milliseconds."""
    return int(time.time() * 1000)


def _sse(event: dict) -> str:
    """Format a dict as an SSE data line."""
    return f"data: {json.dumps(event)}\n\n"


# ── Main generator ───────────────────────────────────────────────────

async def generate_content_stream(topic_id: str):
    """
    Async generator that runs the ADK pipeline for *topic_id* and yields
    AG-UI SSE events suitable for a StreamingResponse.
    """
    topic = TOPICS.get(topic_id)
    if not topic:
        yield _sse({"type": "RUN_ERROR", "message": f"Topic {topic_id} not found", "timestamp": _ts()})
        return

    # Mark topic as generating
    topic.status = "generating"

    thread_id = f"thread-{topic_id}"
    run_id = f"run-{uuid.uuid4().hex[:12]}"
    session_id = f"session-{topic_id}-{uuid.uuid4().hex[:8]}"

    # ── RUN_STARTED ──────────────────────────────────────────────────
    yield _sse({
        "type": "RUN_STARTED",
        "threadId": thread_id,
        "runId": run_id,
        "timestamp": _ts(),
    })

    # Emit initial state
    yield _sse({
        "type": "STATE_SNAPSHOT",
        "snapshot": {
            "topic_id": topic_id,
            "topic_title": topic.title,
            "status": "generating",
            "current_agent": None,
            "progress": 0,
        },
        "timestamp": _ts(),
    })

    # Setup ADK runner
    session_service = InMemorySessionService()
    try:
        await session_service.create_session(
            app_name=APP_NAME,
            user_id=DEFAULT_USER_ID,
            session_id=session_id,
        )
    except Exception:
        pass

    runner = Runner(
        agent=root_agent,
        session_service=session_service,
        app_name=APP_NAME,
    )

    query = (
        f"Write a comprehensive, SEO-optimized blog post about: {topic.title}\n\n"
        f"Description: {topic.description}\n"
        f"Target keywords: {', '.join(topic.keywords)}\n"
        f"Target audience: {topic.target_audience}\n"
        f"Tone: {topic.tone}"
    )
    content = types.Content(role="user", parts=[types.Part(text=query)])

    current_agent = None
    agent_index = 0
    message_counter = 0
    full_text = ""
    current_message_id = None

    try:
        async for event in runner.run_async(
            user_id=DEFAULT_USER_ID,
            session_id=session_id,
            new_message=content,
        ):
            author = getattr(event, "author", None) or "system"

            # ── Detect agent transitions → StepStarted / StepFinished ─
            if author != current_agent and author in AGENT_STEP_LABELS:
                # Close previous message if open
                if current_message_id:
                    yield _sse({
                        "type": "TEXT_MESSAGE_END",
                        "messageId": current_message_id,
                        "timestamp": _ts(),
                    })
                    current_message_id = None

                # Finish previous agent's content stream
                if current_agent:
                    yield _sse({
                        "type": "CUSTOM",
                        "name": "agent_content_end",
                        "value": {"agent": current_agent},
                        "timestamp": _ts(),
                    })
                    yield _sse({
                        "type": "STEP_FINISHED",
                        "stepName": AGENT_STEP_LABELS.get(current_agent, current_agent),
                        "timestamp": _ts(),
                    })

                current_agent = author
                if current_agent in AGENT_ORDER:
                    agent_index = AGENT_ORDER.index(current_agent)

                # Start new step
                step_label = AGENT_STEP_LABELS.get(current_agent, current_agent)
                yield _sse({
                    "type": "STEP_STARTED",
                    "stepName": step_label,
                    "timestamp": _ts(),
                })

                # Emit state delta with progress
                progress = int(((agent_index + 1) / len(AGENT_ORDER)) * 100)
                yield _sse({
                    "type": "STATE_DELTA",
                    "delta": [
                        {"op": "replace", "path": "/current_agent", "value": current_agent},
                        {"op": "replace", "path": "/progress", "value": progress},
                    ],
                    "timestamp": _ts(),
                })

                # Emit a CUSTOM "thought" event
                yield _sse({
                    "type": "CUSTOM",
                    "name": "agent_thought",
                    "value": {
                        "agent": current_agent,
                        "thought": step_label,
                        "agent_index": agent_index,
                    },
                    "timestamp": _ts(),
                })

                # Signal the start of this agent's content stream
                yield _sse({
                    "type": "CUSTOM",
                    "name": "agent_content_start",
                    "value": {
                        "agent": current_agent,
                        "label": step_label,
                    },
                    "timestamp": _ts(),
                })

            # ── Content from agents (text + thoughts) ───────────────
            if event.content and event.content.parts:
                for part in event.content.parts:
                    # Thinking / reasoning parts (from ThinkingConfig)
                    is_thought = getattr(part, "thought", False)

                    if part.text and is_thought:
                        thought_text = part.text
                        # Stream thinking in chunks
                        chunk_size = 100
                        for i in range(0, len(thought_text), chunk_size):
                            chunk = thought_text[i:i + chunk_size]
                            if chunk:
                                yield _sse({
                                    "type": "CUSTOM",
                                    "name": "agent_thinking",
                                    "value": {
                                        "agent": current_agent or author,
                                        "delta": chunk,
                                    },
                                    "timestamp": _ts(),
                                })

                    elif part.text:
                        text = part.text
                        
                        # Start new message if needed
                        if not current_message_id:
                            message_counter += 1
                            current_message_id = f"msg-{run_id}-{message_counter}"
                            yield _sse({
                                "type": "TEXT_MESSAGE_START",
                                "messageId": current_message_id,
                                "role": "assistant",
                                "timestamp": _ts(),
                            })

                        # Stream content in chunks for a responsive feel
                        chunk_size = 120
                        for i in range(0, len(text), chunk_size):
                            chunk = text[i:i + chunk_size]
                            if chunk:
                                yield _sse({
                                    "type": "TEXT_MESSAGE_CONTENT",
                                    "messageId": current_message_id,
                                    "delta": chunk,
                                    "timestamp": _ts(),
                                })
                                # Also emit per-agent content chunk
                                yield _sse({
                                    "type": "CUSTOM",
                                    "name": "agent_content_chunk",
                                    "value": {
                                        "agent": current_agent or author,
                                        "delta": chunk,
                                    },
                                    "timestamp": _ts(),
                                })
                                full_text += chunk
                                await asyncio.sleep(0.02) # Simulate streaming delay

        # ── Close any open message ───────────────────────────────────
        if current_message_id:
            yield _sse({
                "type": "TEXT_MESSAGE_END",
                "messageId": current_message_id,
                "timestamp": _ts(),
            })

        # ── Finish last agent content + step ─────────────────────────
        if current_agent:
            yield _sse({
                "type": "CUSTOM",
                "name": "agent_content_end",
                "value": {"agent": current_agent},
                "timestamp": _ts(),
            })
            yield _sse({
                "type": "STEP_FINISHED",
                "stepName": AGENT_STEP_LABELS.get(current_agent, current_agent),
                "timestamp": _ts(),
            })

        # ── Store draft on topic ─────────────────────────────────────
        topic.draft_content = full_text
        topic.status = "draft_ready"

        # ── Final state snapshot ─────────────────────────────────────
        yield _sse({
            "type": "STATE_SNAPSHOT",
            "snapshot": {
                "topic_id": topic_id,
                "topic_title": topic.title,
                "status": "draft_ready",
                "current_agent": None,
                "progress": 100,
            },
            "timestamp": _ts(),
        })

        # ── RUN_FINISHED ─────────────────────────────────────────────
        yield _sse({
            "type": "RUN_FINISHED",
            "threadId": thread_id,
            "runId": run_id,
            "result": {"status": "draft_ready", "content_length": len(full_text)},
            "timestamp": _ts(),
        })

    except Exception as e:
        logger.error(f"AG-UI generation error: {e}")
        traceback.print_exc()
        topic.status = "backlog"
        yield _sse({
            "type": "RUN_ERROR",
            "message": str(e),
            "code": "AGENT_ERROR",
            "timestamp": _ts(),
        })
