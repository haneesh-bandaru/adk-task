"""
Chat endpoints — direct ADK agent interaction (non-AG-UI).
"""
import json
import traceback

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.genai import types

from app.config import APP_NAME, logger

try:
    from app.agents.workflow import root_agent
except ImportError:
    from app.agents.workflow import workflow as root_agent

router = APIRouter(tags=["Chat"])


class InteractionRequest(BaseModel):
    query: str
    user_id: str = "default_user"
    session_id: str = "blog_session_01"


# ── Non-streaming chat ───────────────────────────────────────────────

@router.post("/chat")
async def chat_with_agi(request: InteractionRequest):
    """
    Executes the Root Blog Writing Agent sequence.
    Manages the SEO → Research → Headlines → Audit pipeline.
    """
    session_service = InMemorySessionService()

    await session_service.create_session(
        app_name=APP_NAME,
        user_id=request.user_id,
        session_id=request.session_id,
    )

    runner = Runner(
        agent=root_agent,
        session_service=session_service,
        app_name=APP_NAME,
    )

    content = types.Content(role="user", parts=[types.Part(text=request.query)])
    final_response_text = ""

    try:
        logger.info(f"Starting agent run for user {request.user_id}")

        async for event in runner.run_async(
            user_id=request.user_id,
            session_id=request.session_id,
            new_message=content,
        ):
            pass

        session = await session_service.get_session(
            app_name=APP_NAME,
            user_id=request.user_id,
            session_id=request.session_id,
        )

        if session.events:
            for event in reversed(session.events):
                if event.content and event.content.role == "model":
                    for part in event.content.parts:
                        if part.text:
                            final_response_text += part.text
                    break

    except Exception as e:
        logger.error(f"Agent Execution Error: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Agent Execution Error: {str(e)}")

    return {
        "status": "success",
        "agent": root_agent.name,
        "response": final_response_text,
    }


# ── Streaming chat (SSE) ─────────────────────────────────────────────

async def _event_generator(query: str, user_id: str, session_id: str):
    session_service = InMemorySessionService()

    try:
        await session_service.create_session(
            app_name=APP_NAME,
            user_id=user_id,
            session_id=session_id,
        )
    except Exception:
        pass

    runner = Runner(
        agent=root_agent,
        session_service=session_service,
        app_name=APP_NAME,
    )

    content = types.Content(role="user", parts=[types.Part(text=query)])

    try:
        async for event in runner.run_async(
            user_id=user_id,
            session_id=session_id,
            new_message=content,
        ):
            author = event.author or "system"
            evt_data = {
                "author": author,
                "agent": author,
                "text": "",
                "is_final": event.is_final_response() if hasattr(event, "is_final_response") else False,
            }

            if event.content and event.content.parts:
                for part in event.content.parts:
                    if part.text:
                        evt_data["text"] += part.text

            if evt_data["text"] or evt_data["author"]:
                yield f"data: {json.dumps(evt_data)}\n\n"

        yield f"data: {json.dumps({'status': 'completed'})}\n\n"

    except Exception as e:
        yield f"data: {json.dumps({'error': str(e)})}\n\n"


@router.get("/chat/stream")
async def stream_agent_chat(
    query: str,
    user_id: str = "default_user",
    session_id: str = "blog_session_01",
):
    return StreamingResponse(
        _event_generator(query, user_id, session_id),
        media_type="text/event-stream",
    )
